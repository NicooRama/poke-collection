import {Pokemon, RegionType, regionTypes, PokedexEntry} from "../pokemon.interface";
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

const extractPokedexNumbersFromSpecie = (specie: any): PokedexEntry[] => {
    if (!specie.pokedex_numbers || !Array.isArray(specie.pokedex_numbers)) {
        return [];
    }

    return specie.pokedex_numbers.map((pokedexEntry: any) => ({
        entryNumber: pokedexEntry.entry_number,
        pokedex: {
            name: pokedexEntry.pokedex.name,
            url: pokedexEntry.pokedex.url,
        }
    }));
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
        pokedexNumbers: extractPokedexNumbersFromSpecie(specie),
    }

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

