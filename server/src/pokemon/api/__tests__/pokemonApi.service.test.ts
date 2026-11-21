/**
 * PokeAPI de mentira: los tests no salen a internet (antes pegaban a pokeapi.co y
 * dependían de lo que devolviera ese día). Los datos son un recorte de las
 * respuestas reales con lo que usa el servicio.
 */
const artwork = (id: number) => ({
    front_default: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
    front_shiny: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/${id}.png`,
});

const pokemon = (id: number, name: string, {female = false} = {}) => ({
    id,
    name,
    sprites: {front_female: female ? 'female.png' : null, other: {'official-artwork': artwork(id)}},
    forms: [{name, url: `https://pokeapi.co/api/v2/pokemon-form/${id}/`}],
});

const specie = (id: number, generation: number, varieties: [number, string][]) => ({
    id,
    generation: {url: `https://pokeapi.co/api/v2/generation/${generation}/`},
    evolution_chain: {url: 'https://pokeapi.co/api/v2/evolution-chain/10/'},
    pokedex_numbers: [{entry_number: id, pokedex: {name: 'national', url: 'https://pokeapi.co/api/v2/pokedex/1/'}}],
    varieties: varieties.map(([varietyId, name], index) => ({
        is_default: index === 0,
        pokemon: {name, url: `https://pokeapi.co/api/v2/pokemon/${varietyId}/`},
    })),
});

const node = (id: number, evolvesTo: any[] = []) => ({
    species: {url: `https://pokeapi.co/api/v2/pokemon-species/${id}/`},
    evolves_to: evolvesTo,
});

const fakeApi: Record<string, any> = {
    '/pokemon-species/172': specie(172, 2, [[172, 'pichu']]),
    '/pokemon-species/25': specie(25, 1, [[25, 'pikachu'], [10199, 'pikachu-gmax']]),
    '/pokemon-species/26': specie(26, 1, [[26, 'raichu'], [10100, 'raichu-alola']]),
    '/evolution-chain/10': {chain: node(172, [node(25, [node(26)])])},
    '/pokemon/172': pokemon(172, 'pichu'),
    '/pokemon/25': pokemon(25, 'pikachu', {female: true}),
    '/pokemon/10199': pokemon(10199, 'pikachu-gmax'),
    '/pokemon/26': pokemon(26, 'raichu', {female: true}),
    '/pokemon/10100': pokemon(10100, 'raichu-alola'),
};

const mockGet = jest.fn(async (url: string) => {
    if (!(url in fakeApi)) throw Object.assign(new Error(`404 ${url}`), {response: {status: 404}});
    return {data: fakeApi[url]};
});

jest.mock('axios', () => ({
    __esModule: true,
    default: {
        create: () => ({
            get: (url: string) => mockGet(url),
            interceptors: {response: {use: jest.fn()}},
        }),
    },
}));

jest.mock('../../../config/redis.config', () => ({
    generateCacheKey: (prefix: string, params: any) => `${prefix}:${JSON.stringify(params)}`,
    getCache: jest.fn().mockResolvedValue(null),
    setCache: jest.fn().mockResolvedValue(undefined),
}));

import {getPokemon, getPokemonFamilyInfo, getSpecie} from "../pokemonApi.service";
import {getCache, setCache} from "../../../config/redis.config";

describe('pokemonApi.service', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        (getCache as jest.Mock).mockResolvedValue(null);
    });

    describe('getPokemon', () => {
        it('lo trae de la API y lo guarda en el cache', async () => {
            const result = await getPokemon(25);
            expect(result.name).toBe('pikachu');
            expect(mockGet).toHaveBeenCalledWith('/pokemon/25');
            expect(setCache).toHaveBeenCalledWith(expect.stringContaining('pokemon'), fakeApi['/pokemon/25'], expect.any(Number));
        });

        it('si está en el cache no llama a la API', async () => {
            (getCache as jest.Mock).mockResolvedValueOnce({name: 'cacheado'});
            const result = await getPokemon(25);
            expect(result).toEqual({name: 'cacheado'});
            expect(mockGet).not.toHaveBeenCalled();
        });
    });

    describe('getSpecie', () => {
        it('devuelve la especie', async () => {
            const result = await getSpecie(26);
            expect(result.id).toBe(26);
            expect(mockGet).toHaveBeenCalledWith('/pokemon-species/26');
        });
    });

    describe('getPokemonFamilyInfo', () => {
        it('arma la familia en orden de evolución, con las variedades después de cada especie', async () => {
            const family = await getPokemonFamilyInfo(25);
            expect(family.map(p => p.name)).toEqual(['pichu', 'pikachu', 'pikachu-gmax', 'raichu', 'raichu-alola']);
        });

        it('completa los datos de cada pokémon', async () => {
            const family = await getPokemonFamilyInfo(25);
            const byName = Object.fromEntries(family.map(p => [p.name, p]));

            expect(byName['pichu']).toEqual({
                id: 172,
                number: 172,
                name: 'pichu',
                specieId: 172,
                evolutionChainId: 10,
                generation: 2,
                image: {normal: artwork(172).front_default, shiny: artwork(172).front_shiny},
                region: 'original',
                gender: 'male',
                hasFemaleVariant: false,
                forms: [{name: 'pichu', url: 'https://pokeapi.co/api/v2/pokemon-form/172/'}],
                isMega: false,
                isGigantamax: false,
                pokedexNumbers: [{entryNumber: 172, pokedex: {name: 'national', url: 'https://pokeapi.co/api/v2/pokedex/1/'}}],
            });
            expect(byName['pikachu'].hasFemaleVariant).toBe(true);
            expect(byName['pikachu-gmax']).toEqual(expect.objectContaining({isGigantamax: true, specieId: 25, number: 10199}));
            expect(byName['raichu-alola']).toEqual(expect.objectContaining({region: 'alola', specieId: 26, generation: 1}));
        });

        it('falla si la especie no existe', async () => {
            await expect(getPokemonFamilyInfo(99999)).rejects.toThrow('404');
        });
    });
});
