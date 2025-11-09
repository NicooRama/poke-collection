import {Pokemon, RegionType, regionTypes, PokemonGame} from "../pokemon.interface";
import axios from 'axios';
import { getCache, setCache, generateCacheKey } from '../../config/redis.config';

const api = axios.create({
    baseURL: 'https://pokeapi.co/api/v2',
});

const CACHE_EXPIRATION = 25200; // 1 hour in seconds

export const getPokemon = async (idOrName: string | number): Promise<any> => {
    const cacheKey = generateCacheKey('pokemon', { idOrName });
    const cachedData = await getCache(cacheKey);
    
    if (cachedData) {
        return cachedData;
    }

    const response = await api.get(`/pokemon/${idOrName}`);
    await setCache(cacheKey, response.data, CACHE_EXPIRATION);
    return response.data
}

export const getAllPokemons = async (): Promise<any> => {
    const cacheKey = generateCacheKey('all-pokemons', {});
    const cachedData = await getCache(cacheKey);
    
    if (cachedData) {
        return cachedData;
    }

    const response = await api.get(`/pokemon?limit=-1`);
    await setCache(cacheKey, response.data.results, CACHE_EXPIRATION);
    return response.data.results
}

export const getSpecie = async (idOrName: number): Promise<any> => {
    const cacheKey = generateCacheKey('specie', { idOrName });
    const cachedData = await getCache(cacheKey);
    
    if (cachedData) {
        return cachedData;
    }

    const response = await api.get(`/pokemon-species/${idOrName}`);
    await setCache(cacheKey, response.data, CACHE_EXPIRATION);
    return response.data
}

export const getEvolutionChain = async (idOrName: number): Promise<any> => {
    const cacheKey = generateCacheKey('evolution-chain', { idOrName });
    const cachedData = await getCache(cacheKey);
    
    if (cachedData) {
        return cachedData;
    }

    const response = await api.get(`/evolution-chain/${idOrName}`);
    await setCache(cacheKey, response.data, CACHE_EXPIRATION);
    return response.data
}

const buildEvolutionFamilyIds = (evolutionChain, family: number[]) => {
    const {species, evolves_to} = evolutionChain;
    family.push(getIdFromUrl(species.url));
    if (evolves_to.length > 0) {
        evolves_to.forEach((evolution) => {
            buildEvolutionFamilyIds(evolution, family);
        });
    }
    return family;
}

const parsePokemonForm = (form: any) => {
    return ({
        name: form.name,
        url: form.url,
    });
}

const gameMapping: { [key: string]: PokemonGame } = {
    'red': { name: 'Pokémon Red', generation: 1, platform: 'Game Boy', releaseYear: 1996, abbreviation: 'RD' },
    'blue': { name: 'Pokémon Blue', generation: 1, platform: 'Game Boy', releaseYear: 1996, abbreviation: 'BL' },
    'yellow': { name: 'Pokémon Yellow', generation: 1, platform: 'Game Boy', releaseYear: 1998, abbreviation: 'YL' },
    'gold': { name: 'Pokémon Gold', generation: 2, platform: 'Game Boy Color', releaseYear: 1999, abbreviation: 'GD' },
    'silver': { name: 'Pokémon Silver', generation: 2, platform: 'Game Boy Color', releaseYear: 1999, abbreviation: 'SV' },
    'crystal': { name: 'Pokémon Crystal', generation: 2, platform: 'Game Boy Color', releaseYear: 2000, abbreviation: 'CR' },
    'ruby': { name: 'Pokémon Ruby', generation: 3, platform: 'Game Boy Advance', releaseYear: 2002, abbreviation: 'RB' },
    'sapphire': { name: 'Pokémon Sapphire', generation: 3, platform: 'Game Boy Advance', releaseYear: 2002, abbreviation: 'SP' },
    'emerald': { name: 'Pokémon Emerald', generation: 3, platform: 'Game Boy Advance', releaseYear: 2004, abbreviation: 'EM' },
    'firered': { name: 'Pokémon FireRed', generation: 3, platform: 'Game Boy Advance', releaseYear: 2004, abbreviation: 'FR' },
    'leafgreen': { name: 'Pokémon LeafGreen', generation: 3, platform: 'Game Boy Advance', releaseYear: 2004, abbreviation: 'LG' },
    'diamond': { name: 'Pokémon Diamond', generation: 4, platform: 'Nintendo DS', releaseYear: 2006, abbreviation: 'DM' },
    'pearl': { name: 'Pokémon Pearl', generation: 4, platform: 'Nintendo DS', releaseYear: 2006, abbreviation: 'PL' },
    'platinum': { name: 'Pokémon Platinum', generation: 4, platform: 'Nintendo DS', releaseYear: 2008, abbreviation: 'PT' },
    'heartgold': { name: 'Pokémon HeartGold', generation: 4, platform: 'Nintendo DS', releaseYear: 2009, abbreviation: 'HG' },
    'soulsilver': { name: 'Pokémon SoulSilver', generation: 4, platform: 'Nintendo DS', releaseYear: 2009, abbreviation: 'SS' },
    'black': { name: 'Pokémon Black', generation: 5, platform: 'Nintendo DS', releaseYear: 2010, abbreviation: 'BK' },
    'white': { name: 'Pokémon White', generation: 5, platform: 'Nintendo DS', releaseYear: 2010, abbreviation: 'WH' },
    'black-2': { name: 'Pokémon Black 2', generation: 5, platform: 'Nintendo DS', releaseYear: 2012, abbreviation: 'B2' },
    'white-2': { name: 'Pokémon White 2', generation: 5, platform: 'Nintendo DS', releaseYear: 2012, abbreviation: 'W2' },
    'x': { name: 'Pokémon X', generation: 6, platform: 'Nintendo 3DS', releaseYear: 2013, abbreviation: 'X' },
    'y': { name: 'Pokémon Y', generation: 6, platform: 'Nintendo 3DS', releaseYear: 2013, abbreviation: 'Y' },
    'omega-ruby': { name: 'Pokémon Omega Ruby', generation: 6, platform: 'Nintendo 3DS', releaseYear: 2014, abbreviation: 'OR' },
    'alpha-sapphire': { name: 'Pokémon Alpha Sapphire', generation: 6, platform: 'Nintendo 3DS', releaseYear: 2014, abbreviation: 'AS' },
    'sun': { name: 'Pokémon Sun', generation: 7, platform: 'Nintendo 3DS', releaseYear: 2016, abbreviation: 'SN' },
    'moon': { name: 'Pokémon Moon', generation: 7, platform: 'Nintendo 3DS', releaseYear: 2016, abbreviation: 'MN' },
    'ultra-sun': { name: 'Pokémon Ultra Sun', generation: 7, platform: 'Nintendo 3DS', releaseYear: 2017, abbreviation: 'US' },
    'ultra-moon': { name: 'Pokémon Ultra Moon', generation: 7, platform: 'Nintendo 3DS', releaseYear: 2017, abbreviation: 'UM' },
    'lets-go-pikachu': { name: 'Pokémon Let\'s Go, Pikachu!', generation: 7, platform: 'Nintendo Switch', releaseYear: 2018, abbreviation: 'LP' },
    'lets-go-eevee': { name: 'Pokémon Let\'s Go, Eevee!', generation: 7, platform: 'Nintendo Switch', releaseYear: 2018, abbreviation: 'LE' },
    'sword': { name: 'Pokémon Sword', generation: 8, platform: 'Nintendo Switch', releaseYear: 2019, abbreviation: 'SW' },
    'shield': { name: 'Pokémon Shield', generation: 8, platform: 'Nintendo Switch', releaseYear: 2019, abbreviation: 'SH' },
    'brilliant-diamond': { name: 'Pokémon Brilliant Diamond', generation: 8, platform: 'Nintendo Switch', releaseYear: 2021, abbreviation: 'BD' },
    'shining-pearl': { name: 'Pokémon Shining Pearl', generation: 8, platform: 'Nintendo Switch', releaseYear: 2021, abbreviation: 'SP' },
    'legends-arceus': { name: 'Pokémon Legends: Arceus', generation: 8, platform: 'Nintendo Switch', releaseYear: 2022, abbreviation: 'LA' },
    'scarlet': { name: 'Pokémon Scarlet', generation: 9, platform: 'Nintendo Switch', releaseYear: 2022, abbreviation: 'SC' },
    'violet': { name: 'Pokémon Violet', generation: 9, platform: 'Nintendo Switch', releaseYear: 2022, abbreviation: 'VT' }
};

const extractGamesFromSpecie = (specie: any): PokemonGame[] => {
    if (!specie.game_indices || !Array.isArray(specie.game_indices)) {
        return [];
    }

    const games: PokemonGame[] = [];
    const seenGames = new Set<string>();

    specie.game_indices.forEach((gameIndex: any) => {
        if (gameIndex.version && gameIndex.version.name) {
            const gameName = gameIndex.version.name;
            const gameData = gameMapping[gameName];
            
            if (gameData && !seenGames.has(gameName)) {
                games.push(gameData);
                seenGames.add(gameName);
            }
        }
    });

    return games.sort((a, b) => a.generation - b.generation || a.releaseYear - b.releaseYear);
}

const getPokemonsToPersist = (pokemon: any, specie: any, evolutionChainId: number): Pokemon => {
    const pokemonData: Pokemon = {
        id: pokemon.id,
        number: pokemon.id,
        name: pokemon.name,
        specieId: specie.id,
        evolutionChainId,
        generation: getIdFromUrl(specie.generation.url),
        image: {
            normal: pokemon.sprites.other['official-artwork'].front_default,
            shiny: (pokemon.sprites.other['official-artwork'] as any).front_shiny,
        },
        region: getRegionFromVariety(pokemon) || 'original', //TODO: NO ESTA FUNCIONANDO, CORREGIR PARA FILTRAR
        gender: 'male',
        hasFemaleVariant: !!pokemon.sprites.front_female,
        forms: pokemon.forms.map(parsePokemonForm),
        isMega: pokemon.name.includes('-mega'),
        isGigantamax: pokemon.name.includes('-gmax'),
        games: extractGamesFromSpecie(pokemon),
    }

    // console.log(JSON.stringify(pokemonData, null, 2));

    return pokemonData;
}

export const getPokemonFamilyInfo = async (id: number): Promise<Pokemon[]> => {
    const specie = await getSpecie(id);
    const evolutionChainId = getIdFromUrl(specie.evolution_chain.url);
    if (!evolutionChainId) throw new Error('No se pudo obtener la cadena de evolución');
    const evolutionChain = await getEvolutionChain(Number(evolutionChainId));

    const evolutionOrderedIds = buildEvolutionFamilyIds(evolutionChain.chain, []);
    const species: any[] = await Promise.all(evolutionOrderedIds.map(async (pokemonId) => {
        return await getSpecie(pokemonId);
    }));
    const pokemons: any[] = await Promise.all(evolutionOrderedIds.map(async (pokemonId) => {
        return await getPokemon(pokemonId);
    }));
    species.sort((a, b) => evolutionOrderedIds.indexOf(a.id) - evolutionOrderedIds.indexOf(b.id));
    pokemons.sort((a, b) => evolutionOrderedIds.indexOf(a.id) - evolutionOrderedIds.indexOf(b.id));

    const pokemonFamily: Pokemon[] = [];

    for (let i = 0; i < pokemons.length; i++) {
        const pokemon = pokemons[i];
        const specie = species[i];
        const evolutionChainId = getIdFromUrl(specie.evolution_chain.url);
        pokemonFamily.push(getPokemonsToPersist(pokemon, specie, evolutionChainId));

        if (hasOtherVarieties(specie)) {
            const varieties = specie.varieties.filter((variety) => variety.is_default === false);
            for (const variety of varieties) {
                const {url} = variety.pokemon;
                const varietyPokemon = await getPokemon(getIdFromUrl(url));
                pokemonFamily.push(getPokemonsToPersist(varietyPokemon, specie, evolutionChainId));
            }
        }
    }

    return pokemonFamily;
}

const getRegionGeneration = (region: string) => {
    if (region === 'alola') return 7;
    if (region === 'galar' || region === 'hisui') return 8;
    if (region === 'paldea') return 9;
    return 0;
}

//TODO: se tienen que persistir las otras variedades
const getRegionVarieties = (specie: any, region: string): any[] => {
    return specie.varieties.filter((variety) => variety.pokemon.name.includes(`-${region}`));
}

//TODO: NO ESTA FUNCIONANDO, CORREGIR
const getRegionFromVariety = (variety: any): string => {
    if(!variety || !variety.name) return null;
    return regionTypes.find((region) => variety.name.includes(`-${region}`));
}

const hasOtherVarieties = (specie: any): boolean => {
    return specie.varieties.length > 1;
}

const hasOtherRegionVarieties = (specie: any): boolean => {
    return specie.varieties.some((variety) => regionTypes.some((region) => variety.pokemon.name.includes(`-${region}`)));
}

const getIdFromUrl = (url: string): number => {
    try {
        return Number(url.split('/').reverse()[1]);
    } catch (e) {
        throw new Error(`No se pudo obtener el id del pokemon desde la url [${url}]`);
    }
}

export const getPokedexList = async (): Promise<any> => {
    const cacheKey = generateCacheKey('pokedex-list', {});
    const cachedData = await getCache(cacheKey);
    
    if (cachedData) {
        return cachedData;
    }

    const response = await api.get('/pokedex?limit=1000');
    await setCache(cacheKey, response.data, CACHE_EXPIRATION);
    return response.data;
}

export const getPokedexById = async (id: number): Promise<any> => {
    const cacheKey = generateCacheKey('pokedex', { id });
    const cachedData = await getCache(cacheKey);
    
    if (cachedData) {
        return cachedData;
    }

    const response = await api.get(`/pokedex/${id}`);
    await setCache(cacheKey, response.data, CACHE_EXPIRATION);
    return response.data;
}

export const fetchLocationDetails = async (url: string): Promise<any> => {
    const cacheKey = generateCacheKey('location', { url });
    const cachedData = await getCache(cacheKey);
    
    if (cachedData) {
        return cachedData;
    }

    const response = await api.get(url);
    await setCache(cacheKey, response.data, CACHE_EXPIRATION);
    return response.data;
}

export const fetchTypeDetails = async (url: string): Promise<any> => {
    const cacheKey = generateCacheKey('type', { url });
    const cachedData = await getCache(cacheKey);
    
    if (cachedData) {
        return cachedData;
    }

    const response = await api.get(url);
    await setCache(cacheKey, response.data, CACHE_EXPIRATION);
    return response.data;
}

export const fetchMoveDetails = async (url: string): Promise<any> => {
    const cacheKey = generateCacheKey('move', { url });
    const cachedData = await getCache(cacheKey);
    
    if (cachedData) {
        return cachedData;
    }

    const response = await api.get(url);
    await setCache(cacheKey, response.data, CACHE_EXPIRATION);
    return response.data;
}

export const fetchItemDetails = async (url: string): Promise<any> => {
    const cacheKey = generateCacheKey('item', { url });
    const cachedData = await getCache(cacheKey);
    
    if (cachedData) {
        return cachedData;
    }

    try {
        const response = await api.get(url);
        await setCache(cacheKey, response.data, CACHE_EXPIRATION);
        return response.data;
    } catch (error) {
        return null;
    }
}

