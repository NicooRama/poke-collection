import {PokedexEntry, Pokemon, regionTypes} from "../pokemon.interface";
import axios from 'axios';
import {generateCacheKey, getCache, setCache} from '../../config/redis.config';
import {logger} from '../../core/logger';
import {Result} from "@consus/node-core";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const api = axios.create({
    baseURL: 'https://pokeapi.co/api/v2',
    timeout: 30000,
});

api.interceptors.response.use(undefined, async (error) => {
    const config = error.config;
    if (!config || config.__retryCount >= 3) return Promise.reject(error);

    const status = error.response?.status;
    if (status === 429 || status >= 500 || error.code === 'ECONNABORTED') {
        config.__retryCount = (config.__retryCount || 0) + 1;
        const backoff = config.__retryCount * 2000;
        logger.error(`[PokeAPI] Retry ${config.__retryCount}/3 for ${config.url} (${status || error.code}) — waiting ${backoff}ms`, {error,});
        await delay(backoff);
        return api(config);
    }
    return Promise.reject(error);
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

export const getPokemonForm = async (id: number): Promise<any> => {
    const cacheKey = generateCacheKey('pokemon-form', { id });
    const cachedData = await getCache(cacheKey);

    if (cachedData) {
        return cachedData;
    }

    const response = await api.get(`/pokemon-form/${id}`);
    await setCache(cacheKey, response.data, CACHE_EXPIRATION);
    return response.data;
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

const VERSION_GROUP_CACHE_EXPIRATION = 604800; // 1 semana: el orden de los juegos no cambia

/**
 * El orden cronológico de cada grupo de versiones (`red-blue` → 1, ...).
 *
 * Hace falta porque el orden en que la PokeAPI lista los grupos NO es el de
 * salida de los juegos: `red-green-japan` y `blue-japan` se agregaron hace poco
 * y quedaron al final, así que "el último" de una lista puede ser un juego de
 * 1996. El campo `order` de cada grupo es el orden real.
 *
 * Son ~30 pedidos la primera vez; después vive una semana en redis.
 */
export const getVersionGroupOrder = async (): Promise<Record<string, number>> => {
    const cacheKey = generateCacheKey('version-group-order', {});
    const cachedData = await getCache(cacheKey);
    if (cachedData) return cachedData;

    const list = await api.get('/version-group?limit=200');
    const entries = await Promise.all(list.data.results.map(async (group: any) => {
        const detail = await api.get('/version-group/' + group.name);
        return [group.name, detail.data.order] as [string, number];
    }));
    const order = Object.fromEntries(entries);
    await setCache(cacheKey, order, VERSION_GROUP_CACHE_EXPIRATION);
    return order;
};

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

const FULL_DATASET_CACHE_EXPIRATION = 86400; // 24 hours
const BATCH_SIZE = 10;
const BATCH_DELAY_MS = 1500;

const getAllSpecies = async (): Promise<any[]> => {
    const cacheKey = generateCacheKey('all-species-list', {});
    const cachedData = await getCache(cacheKey);
    if (cachedData) return cachedData;

    const response = await api.get('/pokemon-species?limit=2000');
    const results = response.data.results;
    await setCache(cacheKey, results, CACHE_EXPIRATION);
    return results;
}

export const getAllPokemonData = async (): Promise<Pokemon[]> => {
    const cacheKey = generateCacheKey('all-pokemon-data', {});
    const cachedData = await getCache(cacheKey);
    if (cachedData) return cachedData;

    const speciesList = await getAllSpecies();
    const allPokemon: Pokemon[] = [];
    const totalBatches = Math.ceil(speciesList.length / BATCH_SIZE);

    logger.info(`[getAllPokemonData] Starting fetch of ${speciesList.length} species in ${totalBatches} batches`, {result: Result.IN_PROGRESS});

    for (let i = 0; i < speciesList.length; i += BATCH_SIZE) {
        const batchNum = Math.floor(i / BATCH_SIZE) + 1;
        const batch = speciesList.slice(i, i + BATCH_SIZE);
        const batchResults = await Promise.all(batch.map(async (entry) => {
            const specieId = getIdFromUrl(entry.url);
            const pokemons: Pokemon[] = [];
            try {
                const specie = await getSpecie(specieId);
                const evolutionChainId = specie.evolution_chain
                    ? getIdFromUrl(specie.evolution_chain.url)
                    : null;

                for (const variety of specie.varieties) {
                    try {
                        const pokemonId = getIdFromUrl(variety.pokemon.url);
                        const pokemon = await getPokemon(pokemonId);
                        pokemons.push(getPokemonsToPersist(pokemon, specie, evolutionChainId));
                    } catch (e) {
                        logger.error(`[getAllPokemonData] Failed to fetch variety ${variety.pokemon.name}`, {error: e});
                    }
                }
            } catch (e) {
                logger.error(`[getAllPokemonData] Failed to fetch species ${specieId}`, {error: e});
            }
            return pokemons;
        }));
        allPokemon.push(...batchResults.flat());
        logger.info(`[getAllPokemonData] Batch ${batchNum}/${totalBatches} done — ${allPokemon.length} pokemon so far`, {result: Result.SUCCESS});

        if (i + BATCH_SIZE < speciesList.length) {
            await delay(BATCH_DELAY_MS);
        }
    }

    logger.info(`[getAllPokemonData] Completed. Total: ${allPokemon.length} pokemon`, {result: Result.SUCCESS});
    await setCache(cacheKey, allPokemon, FULL_DATASET_CACHE_EXPIRATION);
    return allPokemon;
}

export const findPokemonById = async (id: number): Promise<Pokemon | undefined> => {
    const allPokemon = await getAllPokemonData();
    return allPokemon.find(p => p.id === id);
}

export const findPokemonByName = async (name: string): Promise<Pokemon | undefined> => {
    const allPokemon = await getAllPokemonData();
    return allPokemon.find(p => p.name === name);
}

