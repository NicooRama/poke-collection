import { EvolutionCondition, EvolutionConditionItem, EvolutionConditionItemWithImage, EvolutionConditionType, Pokemon } from "./pokemon.interface";
import { Evolution, EvolutionDetails, EvolutionDetailsItem } from "../evolutionChain/evolutionChain.interface";
import {
    getAllPokemonData,
    getEvolutionChain,
    fetchLocationDetails,
    fetchTypeDetails,
    fetchMoveDetails,
    fetchItemDetails
} from './api/pokemonApi.service';
import { CollectionModel } from "../collection/collection.model";
import { PokemonFromCollectionModel } from "../collection/pokemon/pokemonFromCollection.model";
import { DynamaxPokemonModel } from "../go/dynamax/dynamaxPokemon.model";
import { ShadowPokemonModel } from "../go/shadow/shadowPokemon.model";
import { PokemonFormModel } from "../pokemon-form/pokemonForm.model";
import { PokemonPokeballsModel } from "../pokemon-pokeballs/pokemonPokeballs.model";
import { filterByCustomSelection } from "../collection/collection.custom";

// ---- Form image merging ----

const mergeFormImages = async (pokemons: any[]): Promise<any[]> => {
    const formDocs = await PokemonFormModel.find({
        $or: [
            { 'image.normal': { $exists: true, $ne: '' } },
            { 'image.shiny': { $exists: true, $ne: '' } },
        ]
    }).lean();

    if (formDocs.length === 0) return pokemons;

    const formsByName = new Map(formDocs.map((f: any) => [f.name, f]));

    return pokemons.map(pokemon => {
        if (!pokemon.forms || pokemon.forms.length <= 1) return pokemon;

        const enrichedForms = pokemon.forms.map(form => {
            const isDefault = form.name === pokemon.name;
            if (isDefault) return form;

            const formDoc = formsByName.get(form.name);
            if (!formDoc?.image) return form;

            return {
                ...form,
                image: {
                    normal: formDoc.image.normal || undefined,
                    shiny: formDoc.image.shiny || undefined,
                },
            };
        });

        return { ...pokemon, forms: enrichedForms };
    });
};

const getAllPokemonDataWithForms = async (): Promise<Pokemon[]> => {
    const pokemons = await getAllPokemonData();
    return mergeFormImages(pokemons);
};

// ---- Query parsing helpers ----

const gameToPokedexNames: Record<string, string[]> = {
    'za': ['lumiose-city'],
    'za-dlc': ['hyperspace'],
    'scarlet-violet': ['blueberry', 'kitakami', 'paldea'],
    'arceus': ['hisui'],
    'sword-shield': ['crown-tundra', 'isle-of-armor', 'galar'],
    'letsgo': ['letsgo-kanto'],
};

const filterByGame = (pokemons: any[], game: string | { $in: string[] }): any[] => {
    const gameKeys = Array.isArray((game as any)?.$in)
        ? (game as any).$in
        : String(game).split('|').filter(Boolean);
    const pokedexNames = gameKeys.flatMap(key => gameToPokedexNames[key] || []);
    if (pokedexNames.length === 0) return pokemons;
    return pokemons.filter(p => {
        if (!p.pokedexNumbers || p.pokedexNumbers.length === 0) return false;
        return p.pokedexNumbers.some((entry: any) => pokedexNames.includes(entry.pokedex.name));
    });
};

/**
 * Se queda con los pokémon cuya MEJOR pokeball —la primera de `pokeballKeys`—
 * es alguna de las pedidas.
 *
 * Mira la misma asociación que dibuja la grilla (`findPokemonPokeballs`): la
 * primera que matchea pokémon + variante, sin mirar género ni forma. Si el
 * criterio no fuera el mismo, la pantalla podría terminar mostrando una bola
 * distinta de la que se filtró.
 */
const filterByBestPokeball = async (
    pokemons: any[],
    bestPokeball: string | { $in: string[] },
    variant?: string,
): Promise<any[]> => {
    const keys = Array.isArray((bestPokeball as any)?.$in)
        ? (bestPokeball as any).$in
        : String(bestPokeball).split('|').filter(Boolean);
    if (keys.length === 0) return pokemons;

    const docs = await PokemonPokeballsModel.find({ variant: variant || 'normal' }).lean();

    const bestByPokemonId = new Map<number, string>();
    for (const doc of docs as any[]) {
        const pokemonId = Number(doc.pokemonId);
        if (bestByPokemonId.has(pokemonId)) continue;
        bestByPokemonId.set(pokemonId, doc.pokeballKeys?.[0]);
    }

    return pokemons.filter(p => keys.includes(bestByPokemonId.get(Number(p.id))));
};

const getNormalizedQuery = (query) => {
    const normalizedQuery = { ...query };
    const keysToDelete = ['status', 'variant', 'observations', 'variants', 'game', 'bestPokeball', 'isFromGo'];

    Object.keys(query).forEach(key => {
        keysToDelete.forEach(keyToDelete => {
            if (key === keyToDelete || key.startsWith(keyToDelete)) {
                delete normalizedQuery[key];
            }
        });
    });

    if (normalizedQuery.hasFemaleVariant) {
        normalizedQuery.hasFemaleVariant = true;
    }

    if (normalizedQuery.isMega) {
        normalizedQuery.isMega = true;
    }

    if (normalizedQuery.isGigantamax) {
        normalizedQuery.isGigantamax = true;
    }

    return normalizedQuery;
};

const getPokemonsQueryNormalized = (query) => {
    const pokemonsQuery = {
        ...query,
    }

    delete pokemonsQuery.variant;
    delete pokemonsQuery.status;
    delete pokemonsQuery.observations;
    delete pokemonsQuery.game;
    delete pokemonsQuery.bestPokeball;
    delete pokemonsQuery.isFromGo;

    Object.keys(pokemonsQuery).forEach(key => {
        if (key.startsWith('variants')) {
            delete pokemonsQuery[key];
        }
    });

    if (pokemonsQuery.hasFemaleVariant) {
        pokemonsQuery.hasFemaleVariant = true;
    }

    if (pokemonsQuery.isMega) {
        pokemonsQuery.isMega = true;
    }

    if (pokemonsQuery.isGigantamax) {
        pokemonsQuery.isGigantamax = true;
    }

    return pokemonsQuery;
}

const getPokeCollectedQuery = (query) => {
    const pokeCollectedQuery: any = {};
    Object.keys(query).forEach(key => {
        if (key.startsWith('variants')) {
            pokeCollectedQuery[key] = query[key];
        }
    });
    return pokeCollectedQuery;
};

// ---- Filtering helpers ----

const filterByQuery = (pokemons: any[], query: any): any[] => {
    if (!query || Object.keys(query).length === 0) return pokemons;
    return pokemons.filter(p => {
        for (const [key, value] of Object.entries(query)) {
            const strValue = String(value);
            if (key === 'name') {
                const names = Array.isArray((value as any)?.$in)
                    ? (value as any).$in
                    : [strValue];
                const pokeName = String(p[key] ?? '').toLowerCase();
                if (!names.some(n => pokeName.startsWith(n.trim().toLowerCase()))) return false;
            } else if (strValue.startsWith('contains:')) {
                const search = strValue.slice('contains:'.length).toLowerCase();
                if (!String(p[key] ?? '').toLowerCase().includes(search)) return false;
            } else {
                if (p[key] !== value) return false;
            }
        }
        return true;
    });
};

const getNestedValue = (obj: any, path: string): any => {
    if (!obj) return undefined;
    return path.split('.').reduce((acc, part) => acc?.[part], obj);
};

// ---- Collection helpers ----

const getCollectedMap = async (variant: string, userId: string, collectionId: string) => {
    const query: any = { userId, collectionId };
    if (variant) query.variant = variant;
    const collected = await PokemonFromCollectionModel.find(query).lean();
    return new Map(collected.map((c: any) => [c.id, c]));
};

const getVariantsObject = (collected: any): any => {
    if (!collected?.variants) return {};
    if (Array.isArray(collected.variants)) return collected.variants[0] || {};
    return collected.variants;
};

const enrichWithCollected = (pokemons: any[], collectedMap: Map<number, any>, query: any) => {
    return pokemons.map(p => {
        const collected = collectedMap.get(Number(p.id)) || null;
        const result: any = { ...p };

        if (collected) {
            // Sin defaults hardcodeados: cada coleccion declara sus propias
            // `variants` y el consumidor resuelve el pendiente por su cuenta.
            // Sembrar `home` aca hacia aparecer esa variante en colecciones que
            // no la tienen (ej: "Shadow GO", que solo declara shadow/purified).
            result.collected = {
                ...collected,
                variants: getVariantsObject(collected)
            };
        } else {
            result.collected = null;
        }

        if (query.status) {
            result.status = collected?.status || 'pending';
        }

        return result;
    });
};

/**
 * Si el pokémon cargado en la colección vino de Pokémon GO. `isFromGo` llega de
 * la query string ('true' / 'false'); uno que no está cargado cuenta como que no.
 */
const matchesFromGo = (pokemon: any, isFromGo: unknown) =>
    !!pokemon.collected?.isFromGo === (String(isFromGo) === 'true');

const applyCollectionFilters = (pokemons: any[], query: any) => {
    let result = [...pokemons];
    const pokeCollectedQuery = getPokeCollectedQuery(query);
    const variantKeys = Object.keys(pokeCollectedQuery);

    if (query.status) {
        result = result.filter(p => (p.status || (p.collected?.status || 'pending')) === query.status);
    }

    if (query.observations) {
        result = result.filter(p => p.collected?.observations === query.observations);
    }

    if (query.isFromGo !== undefined) {
        result = result.filter(p => matchesFromGo(p, query.isFromGo));
    }

    if (variantKeys.length > 0) {
        result = result.filter(p => {
            return variantKeys.some(key => {
                const value = pokeCollectedQuery[key];
                const fieldValue = getNestedValue(p.collected, key);
                if (value === 'pending') {
                    return !fieldValue || fieldValue === 'pending';
                }
                return fieldValue === value;
            });
        });
    }

    return result;
};

const applyGroupCollectionFilters = (groups: any[], query: any) => {
    let result = [...groups];
    const pokeCollectedQuery = getPokeCollectedQuery(query);
    const variantKeys = Object.keys(pokeCollectedQuery);

    if (query.observations) {
        result = result.filter(g => g.pokemons.some(p => p.collected?.observations === query.observations));
    }

    if (query.isFromGo !== undefined) {
        result = result.filter(g => g.pokemons.some(p => matchesFromGo(p, query.isFromGo)));
    }

    if (variantKeys.length > 0) {
        result = result.filter(g => g.pokemons.some(p => {
            return variantKeys.some(key => {
                const value = pokeCollectedQuery[key];
                const fieldValue = getNestedValue(p.collected, key);
                if (value === 'pending') {
                    return !fieldValue || fieldValue === 'pending';
                }
                return fieldValue === value;
            });
        }));
    }

    if (query.status) {
        result = result.filter(g => g.pokemons.some(p => p.status === query.status));
    }

    return result;
};

const removeCollectedField = (pokemons: any[]) => {
    return pokemons.map(({ collected, ...rest }) => rest);
};

// ---- Grouping helpers ----

const groupByField = (items: any[], field: string): { _id: any, pokemons: any[] }[] => {
    const map = new Map<any, any[]>();
    for (const item of items) {
        const key = item[field];
        if (!map.has(key)) map.set(key, []);
        map.get(key)!.push(item);
    }
    return Array.from(map.entries())
        .sort(([a], [b]) => (a ?? 0) - (b ?? 0))
        .map(([_id, pokemons]) => ({ _id, pokemons }));
};

// ---- Main service functions ----

const find = async (name: string) => {
    const allPokemon = await getAllPokemonDataWithForms();
    return allPokemon.find(p => p.name === name) || null;
};

const all = async (generation = 9) => {
    const allPokemon = await getAllPokemonDataWithForms();
    return allPokemon.filter(p => p.generation <= generation);
};

const getPokemons = async (
    options = {
        query: {},
        sort: {},
        skip: 0,
        limit: 100,
    }): Promise<Pokemon[]> => {
    let { query, sort, skip, limit } = options;
    let pokemons: Pokemon[] = await getAllPokemonDataWithForms();


    if (sort && Object.keys(sort).length > 0) {
        const [sortKey, sortDir] = Object.entries(sort)[0];
        pokemons.sort((a, b) => {
            if (a[sortKey] < b[sortKey]) return -1 * (sortDir as number);
            if (a[sortKey] > b[sortKey]) return 1 * (sortDir as number);
            return 0;
        });
    }

    const start = !isNaN(skip) ? skip : 0;
    if (!isNaN(limit)) {
        pokemons = pokemons.slice(start, start + limit);
    } else {
        pokemons = pokemons.slice(start);
    }

    return pokemons;
};

const countAllByPokedex = async (userId: string, collectionId: string, generation = 9, options = {
    query: {} as any,
}) => {
    const normalizedQuery = getNormalizedQuery(options.query);

    let pokemons: any[] = await getAllPokemonDataWithForms();
    pokemons = pokemons.filter(p => p.generation <= generation);
    pokemons = filterByCustomSelection(pokemons, await CollectionModel.findById(collectionId).lean());
    pokemons = filterByQuery(pokemons, normalizedQuery);
    if (options.query.game) pokemons = filterByGame(pokemons, options.query.game);
    if (options.query.bestPokeball) pokemons = await filterByBestPokeball(pokemons, options.query.bestPokeball, options.query.variant);

    const collectedMap = await getCollectedMap(options.query.variant, userId, collectionId);
    let enriched = enrichWithCollected(pokemons, collectedMap, options.query);
    enriched = applyCollectionFilters(enriched, options.query);

    return enriched.length;
};

const allByPokedex = async (
    userId: string,
    collectionId: string,
    generation = 9,
    options = {
        query: {} as any,
        sort: {},
        skip: 0,
        limit: 100,
    }): Promise<{ pokemons: Pokemon[] }[]> => {
    let { query = {}, skip = 0, limit = 100 } = options;
    const normalizedQuery = getNormalizedQuery(query);

    let pokemons: any[] = await getAllPokemonDataWithForms();
    pokemons = pokemons.filter(p => p.generation <= generation);
    pokemons = filterByCustomSelection(pokemons, await CollectionModel.findById(collectionId).lean());
    pokemons = filterByQuery(pokemons, normalizedQuery);
    if (query.game) pokemons = filterByGame(pokemons, query.game);
    if (query.bestPokeball) pokemons = await filterByBestPokeball(pokemons, query.bestPokeball, query.variant);
    pokemons.sort((a, b) => a.specieId - b.specieId);

    const collectedMap = await getCollectedMap(query.variant, userId, collectionId);
    let enriched = enrichWithCollected(pokemons, collectedMap, query);
    enriched = applyCollectionFilters(enriched, query);
    enriched.sort((a, b) => a.specieId - b.specieId);

    let cleaned = removeCollectedField(enriched);

    skip = !isNaN(skip) ? skip : 0;
    if (!isNaN(limit)) {
        cleaned = cleaned.slice(skip, skip + limit);
    } else {
        cleaned = cleaned.slice(skip);
    }

    return groupByField(cleaned, 'specieId');
};

const allByPokedexCollection = async (
    userId: string,
    collectionId: string,
    pokedexId: number,
    options = {
        query: {} as any,
        sort: {},
        skip: 0,
        limit: 100,
    }): Promise<{ pokemons: Pokemon[] }[]> => {
    let { query = {}, skip = 0, limit = 100 } = options;
    const normalizedQuery = getNormalizedQuery(query);

    const { PokedexService } = await import('../pokedex/pokedex.service');
    const pokedex = await PokedexService.getPokedexById(pokedexId);
    const entryNumberMap = new Map(pokedex.entries.map((e: any) => [e.name.toLowerCase(), e.entryNumber]));
    const pokemonNames = new Set(pokedex.entries.map((e: any) => e.name.toLowerCase()));

    let pokemons: any[] = await getAllPokemonDataWithForms();
    pokemons = pokemons.filter(p => pokemonNames.has(p.name.toLowerCase()));
    pokemons = filterByQuery(pokemons, normalizedQuery);
    if (query.game) pokemons = filterByGame(pokemons, query.game);
    if (query.bestPokeball) pokemons = await filterByBestPokeball(pokemons, query.bestPokeball, query.variant);

    // Add entry numbers and sort
    let withEntryNumbers = pokemons.map(p => ({
        ...p,
        entryNumber: entryNumberMap.get(p.name.toLowerCase()) || 9999
    }));
    withEntryNumbers.sort((a, b) => a.entryNumber - b.entryNumber);

    const collectedMap = await getCollectedMap(query.variant || 'normal', userId, collectionId);
    let enriched = enrichWithCollected(withEntryNumbers, collectedMap, query);
    enriched = applyCollectionFilters(enriched, query);

    let cleaned = removeCollectedField(enriched);

    skip = !isNaN(skip) ? skip : 0;
    if (!isNaN(limit)) {
        cleaned = cleaned.slice(skip, skip + limit);
    } else {
        cleaned = cleaned.slice(skip);
    }

    const groups = groupByField(cleaned, 'specieId');

    // Sort groups by first entry number
    groups.sort((a, b) => {
        const aEntry = a.pokemons[0]?.entryNumber || 9999;
        const bEntry = b.pokemons[0]?.entryNumber || 9999;
        return aEntry - bEntry;
    });

    // Remove entryNumber from result
    return groups.map(g => ({
        ...g,
        pokemons: g.pokemons.map(({ entryNumber, ...p }) => p)
    }));
};

const countAllByPokedexCollection = async (userId: string, collectionId: string, pokedexId: number, options = {
    query: {} as any,
}) => {
    const normalizedQuery = getNormalizedQuery(options.query);

    const { PokedexService } = await import('../pokedex/pokedex.service');
    const pokedex = await PokedexService.getPokedexById(pokedexId);
    const pokemonNames = new Set(pokedex.entries.map((e: any) => e.name.toLowerCase()));

    let pokemons: any[] = await getAllPokemonDataWithForms();
    pokemons = pokemons.filter(p => pokemonNames.has(p.name.toLowerCase()));
    pokemons = filterByQuery(pokemons, normalizedQuery);
    if (options.query.game) pokemons = filterByGame(pokemons, options.query.game);
    if (options.query.bestPokeball) pokemons = await filterByBestPokeball(pokemons, options.query.bestPokeball, options.query.variant);

    const collectedMap = await getCollectedMap(options.query.variant || 'normal', userId, collectionId);
    let enriched = enrichWithCollected(pokemons, collectedMap, options.query);
    enriched = applyCollectionFilters(enriched, options.query);

    return enriched.length;
};

// ---- Evolution chain grouping ----

const buildEvolutionGroups = async (
    generation: number,
    query: any,
    userId: string,
    collectionId: string,
) => {
    const normalizedQuery = getNormalizedQuery(query);
    const collection = await CollectionModel.findById(collectionId).lean();
    const isDynamaxCollection = (collection as any)?.type === 'dynamax';
    const isShadowCollection = (collection as any)?.type === 'shadow';

    let pokemons: any[] = await getAllPokemonDataWithForms();
    pokemons = pokemons.filter(p => p.generation <= generation);
    pokemons = filterByCustomSelection(pokemons, collection);
    if (query.game) pokemons = filterByGame(pokemons, query.game);
    if (query.bestPokeball) pokemons = await filterByBestPokeball(pokemons, query.bestPokeball, query.variant);
    pokemons.sort((a, b) => a.specieId - b.specieId);

    if (isDynamaxCollection) {
        const dynamaxPokes = await DynamaxPokemonModel.find({}).lean();
        const dynamaxIds = new Set(dynamaxPokes.map((d: any) => String(d.id)));
        pokemons = pokemons.filter(p => dynamaxIds.has(String(p.id)));
    }
    if (isShadowCollection) {
        const shadowPokes = await ShadowPokemonModel.find({}).lean();
        const shadowIds = new Set(shadowPokes.map((s: any) => String(s.id)));
        pokemons = pokemons.filter(p => shadowIds.has(String(p.id)));
    }

    let groups = groupByField(pokemons, 'evolutionChainId');

    const pokemonsQuery = getPokemonsQueryNormalized(query);

    if (Object.keys(pokemonsQuery).length > 0) {
        groups = groups.filter(g => g.pokemons.some(p => {
            for (const [key, value] of Object.entries(pokemonsQuery).filter(([_, value]) => value !== undefined)) {
                if(key === 'name') {
                    const names = Array.isArray((value as any)?.$in)
                        ? (value as any).$in
                        : [value as string];
                    return names.some(n => p.name.toLowerCase().startsWith(n.trim().toLowerCase()));
                };
                if (p[key] !== value) return false;
            }
            return true;
        }));
    }

    groups.sort((a, b) => (a._id ?? 0) - (b._id ?? 0));

    // Enrich with collected data
    const collectedMap = await getCollectedMap(query.variant, userId, collectionId);
    groups = groups.map(g => ({
        ...g,
        pokemons: g.pokemons.map(p => {
            const collected = collectedMap.get(Number(p.id)) || null;
            const result: any = { ...p };
            if (collected) {
                // Mismo criterio que enrichWithCollected: sin sembrar `home`.
                result.collected = {
                    ...collected,
                    variants: getVariantsObject(collected)
                };
            } else {
                result.collected = null;
            }
            if (query.status) {
                result.status = collected?.status || 'pending';
            }
            return result;
        })
    }));

    // Apply group-level collection filters
    groups = applyGroupCollectionFilters(groups, query);
    groups.sort((a, b) => (a._id ?? 0) - (b._id ?? 0));

    return groups;
};

const groupByEvolutionChain = async (
    userId: string,
    collectionId: string,
    generation = 9,
    options = {
        query: {} as any,
        sort: {},
        skip: 0,
        limit: 100,
    }): Promise<{ pokemons: Pokemon[] }[]> => {
    let { query = {}, skip = 0, limit = 100 } = options;

    let groups = await buildEvolutionGroups(generation, query, userId, collectionId);

    skip = !isNaN(skip) ? skip : 0;
    if (!isNaN(limit)) {
        groups = groups.slice(skip, skip + limit);
    } else {
        groups = groups.slice(skip);
    }

    return groups.map(g => ({ pokemons: g.pokemons }));
};

const countGroupByEvolutionChain = async (userId: string, collectionId: string, generation = 9, options = {
    query: {} as any,
}) => {
    const groups = await buildEvolutionGroups(generation, options.query, userId, collectionId);
    return groups.length;
};

const getEvolutionChainIds = async (
    userId: string,
    collectionId: string,
    generation = 9,
    options = {
        query: {} as any,
    }): Promise<string[]> => {
    const groups = await buildEvolutionGroups(generation, options.query, userId, collectionId);

    const ids = groups.flatMap(g => g.pokemons.map(p => p.specieId)).filter(id => !!id);
    return [...new Set(ids)] as any;
};

// ---- Evolution condition helpers ----

const getPokemonIdFromUrl = (speciesUrl) => speciesUrl ? Number(speciesUrl.split('/').slice(-2, -1)[0]) : null;

const findEvolvesTo = (evolutionChain: Evolution, specieId: number): Evolution | undefined => {
    if (!evolutionChain) {
        return undefined;
    }

    if (getPokemonIdFromUrl(evolutionChain.species.url) === specieId) {
        return evolutionChain;
    }

    if (!evolutionChain.evolves_to?.length) {
        return undefined;
    }

    for (let i = 0; i < evolutionChain.evolves_to.length; i++) {
        const evolution = evolutionChain.evolves_to[i];
        if (getPokemonIdFromUrl(evolution.species.url) === specieId) {
            return evolution;
        }

        const result = findEvolvesTo(evolution, specieId);
        if (result) {
            return result;
        }
    }

    return undefined;
}

const findAncestorPokemon = (evolutionChain: Evolution, specieId: number): Evolution | undefined => {
    if (!evolutionChain) {
        return undefined;
    }

    if (evolutionChain.evolves_to?.length) {
        for (const evolution of evolutionChain.evolves_to) {
            if (getPokemonIdFromUrl(evolution.species.url) === specieId) {
                return evolutionChain;
            }

            const ancestorResult = findAncestorPokemon(evolution, specieId);
            if (ancestorResult) {
                return ancestorResult;
            }
        }
    }

    return undefined;
}

const getDisplayName = (element: { name: string, names: { language: { name: string }, name: string }[] }): string => {
    return element.names?.find(name => name.language.name === 'en')?.name || element.name;
}

const getLocationDetails = async (location: EvolutionDetailsItem): Promise<EvolutionConditionItem> => {
    if (!location) {
        return null;
    }
    try {
        const locationData = await fetchLocationDetails(location.url);
        return {
            name: location.name,
            displayName: getDisplayName(locationData),
            url: location.url,
        }
    } catch (error) {
        return {
            name: location.name,
            displayName: location.name,
            url: location.url,
        }
    }
}

const getTypeDetails = async (type: EvolutionDetailsItem): Promise<EvolutionConditionItem> => {
    if (!type) {
        return null;
    }
    try {
        const typeData = await fetchTypeDetails(type.url);
        return {
            name: type.name,
            displayName: getDisplayName(typeData),
            url: type.url,
        }
    } catch (error) {
        return {
            name: type.name,
            displayName: type.name,
            url: type.url,
        };
    }
}

const getMoveDetails = async (move: EvolutionDetailsItem): Promise<EvolutionConditionItemWithImage> => {
    if (!move) {
        return null;
    }
    try {
        const moveData = await fetchMoveDetails(move.url);
        return {
            name: move.name,
            displayName: getDisplayName(moveData),
            url: move.url,
            image: moveData.sprites?.default || ''
        }
    } catch (error) {
        return {
            name: move.name,
            displayName: move.name,
            url: move.url,
            image: ''
        };
    }
}

const getPokemonDetailsToEvolutionCondition = async (item: EvolutionDetailsItem, pokemons?: Pokemon[]): Promise<EvolutionConditionItemWithImage> => {
    if (!item) {
        return null;
    }
    let pokemonDetails;
    if (pokemons?.length > 0) {
        pokemonDetails = pokemons.find(pokemon => pokemon.specieId === getPokemonIdFromUrl(item.url));
    } else {
        const allPokemon = await getAllPokemonDataWithForms();
        pokemonDetails = allPokemon.find(p => p.specieId === getPokemonIdFromUrl(item.url));
    }
    if (!pokemonDetails) {
        return null;
    }
    return {
        name: pokemonDetails.name,
        displayName: pokemonDetails.name,
        url: item.url,
        image: pokemonDetails.image.normal,
    }
}

const getItemDetails = async (item: EvolutionDetailsItem): Promise<EvolutionConditionItemWithImage> => {
    if (!item) {
        return null;
    }
    try {
        const itemData = await fetchItemDetails(item.url);
        return {
            name: item.name,
            displayName: getDisplayName(itemData),
            url: item.url,
            image: itemData.sprites?.default || ''
        };
    } catch (error) {
        return {
            name: item.name,
            displayName: item.name,
            url: item.url,
            image: ''
        };
    }
}

const buildEvolutionCondition = async (
    pokemon: Pokemon,
    evolutionChainData: any,
    allPokemon?: Pokemon[]
): Promise<EvolutionCondition | undefined> => {
    const evolution = findEvolvesTo(evolutionChainData?.chain, pokemon.specieId);
    const evolutionDetails: EvolutionDetails = evolution?.evolution_details[0];

    if (!evolutionDetails) return undefined;

    const ancestorPokemon = findAncestorPokemon(evolutionChainData?.chain, pokemon.specieId);
    const ancestorPokemonName = ancestorPokemon?.species?.name || '';

    return {
        pokemonId: pokemon.id,
        ancestorPokemonName,
        type: evolutionDetails.trigger.name as EvolutionConditionType,
        item: await getItemDetails(evolutionDetails.item),
        heldItem: await getItemDetails(evolutionDetails.held_item),
        gender: evolutionDetails.gender,
        level: evolutionDetails.min_level,
        happiness: evolutionDetails.min_happiness,
        needsRain: evolutionDetails.needs_overworld_rain,
        beauty: evolutionDetails.min_beauty,
        turnUpsideDown: evolutionDetails.turn_upside_down,
        timeOfDay: evolutionDetails.time_of_day,
        location: await getLocationDetails(evolutionDetails.location),
        partySpecies: await getPokemonDetailsToEvolutionCondition(evolutionDetails.party_species, allPokemon),
        partyType: await getTypeDetails(evolutionDetails.party_type),
        tradeSpecies: await getPokemonDetailsToEvolutionCondition(evolutionDetails.trade_species, allPokemon),
        relativePhysicalStats: evolutionDetails.relative_physical_stats,
        knowMove: await getMoveDetails(evolutionDetails.known_move),
        knowMoveType: await getMoveDetails(evolutionDetails.known_move_type),
    };
};

/**
 * Un nodo del árbol evolutivo: el pokémon, y de qué cuelga.
 *
 * `condition` es CÓMO SE LLEGA a este nodo desde su ancestro —la misma
 * estructura que ya consume `EvolutionDetails` en el cliente—, así que en la
 * raíz es `null`.
 */
const buildEvolutionNode = async (chainNode: any, allPokemon: Pokemon[], chainData: any) => {
    const specieId = getPokemonIdFromUrl(chainNode?.species?.url);

    /* La variedad por defecto es la que comparte id con la especie; las formas
       regionales y las megas tienen id 10xxx con el mismo specieId. Un árbol
       evolutivo es de especies, no de formas. */
    const pokemon = allPokemon.find(p => p.specieId === specieId && p.id === specieId)
        || allPokemon.find(p => p.specieId === specieId);

    const condition = pokemon ? await buildEvolutionCondition(pokemon, chainData, allPokemon) : undefined;

    const evolvesTo = await Promise.all(
        (chainNode?.evolves_to || []).map((child: any) => buildEvolutionNode(child, allPokemon, chainData))
    );

    return {
        specieId,
        pokemonId: pokemon?.id ?? specieId,
        name: pokemon?.name || chainNode?.species?.name,
        image: pokemon?.image ?? null,
        generation: pokemon?.generation ?? null,
        isBaby: !!chainNode?.is_baby,
        condition: condition ?? null,
        evolvesTo,
    };
};

/**
 * El árbol evolutivo completo al que pertenece un pokémon.
 *
 * Devuelve la cadena entera —no sólo lo que sigue— porque la pregunta que
 * contesta es "de dónde sale y en qué termina": entrando por Wartortle hay que
 * ver Squirtle también. Ramifica: Eevee tiene ocho hijos.
 */
const getEvolutionTree = async (id: string) => {
    const allPokemon = await getAllPokemonDataWithForms();
    const pokemon = allPokemon.find(p => String(p.id) === String(id));
    if (!pokemon?.evolutionChainId) return null;

    const chainData = await getEvolutionChain(pokemon.evolutionChainId);
    if (!chainData?.chain) return null;

    return {
        evolutionChainId: pokemon.evolutionChainId,
        /* El objeto que hace falta para criar al bebé de la cadena (ej: incienso). */
        babyTriggerItem: chainData.baby_trigger_item?.name ?? null,
        root: await buildEvolutionNode(chainData.chain, allPokemon, chainData),
    };
};

const allEvolutionChains = async (): Promise<{ evolutionChainId: number, pokemons: Pokemon[] }[]> => {
    const allPokemon = await getAllPokemonDataWithForms();
    const withChain = allPokemon.filter(p => !!p.evolutionChainId);
    const groups = groupByField(withChain, 'evolutionChainId');
    return groups.map(g => ({ evolutionChainId: g._id, pokemons: g.pokemons }));
};

const getEvolutionCondition = async (id: string): Promise<EvolutionCondition | undefined> => {
    const allPokemon = await getAllPokemonDataWithForms();
    const pokemon = allPokemon.find(p => String(p.id) === id);
    if (!pokemon || !pokemon.evolutionChainId) return undefined;

    const evolutionChainData = await getEvolutionChain(pokemon.evolutionChainId);
    return buildEvolutionCondition(pokemon, evolutionChainData);
};

const getEvolutionConditions = async (pokemonIds: string[]) => {
    const allPokemon = await getAllPokemonDataWithForms();
    const idSet = new Set(pokemonIds);
    const pokemons = allPokemon.filter(p => idSet.has(String(p.id)));

    // Fetch all needed evolution chains
    const chainIds = [...new Set(pokemons.map(p => p.evolutionChainId).filter(Boolean))];
    const chains = await Promise.all(chainIds.map(id => getEvolutionChain(id)));
    const chainMap = new Map(chains.map(c => [c.id, c]));

    const evolutionConditions: EvolutionCondition[] = [];

    for (const pokemon of pokemons) {
        const evolutionChainData = chainMap.get(pokemon.evolutionChainId);
        const condition = await buildEvolutionCondition(pokemon, evolutionChainData, allPokemon);
        if (condition) {
            evolutionConditions.push(condition);
        }
    }

    return evolutionConditions;
};

/**
 * Linea evolutiva de un pokemon dentro de una coleccion del usuario.
 * Matchea el nombre por substring case-insensitive (mismo criterio que las
 * otras busquedas), toma el primer match como ancla y devuelve TODOS los
 * pokemons de su evolutionChainId enriquecidos con el estado en la coleccion.
 */
const evolutionLineInCollection = async (
    userId: string,
    collectionId: string,
    name: string,
): Promise<{ evolutionChainId: number, pokemons: any[] } | null> => {
    const normalized = (name || '').toLowerCase().trim();
    if (!normalized) {
        return null;
    }

    const pokemons = await getAllPokemonDataWithForms();
    const anchor = pokemons.find(p => p.name.toLowerCase().includes(normalized));
    if (!anchor) {
        return null;
    }

    const line = pokemons
        .filter(p => p.evolutionChainId === anchor.evolutionChainId)
        .sort((a, b) => a.number - b.number);

    // Sin filtrar por variante: queremos el estado completo de cada pokemon
    // de la linea dentro de la coleccion.
    const collectedMap = await getCollectedMap('', userId, collectionId);

    return {
        evolutionChainId: anchor.evolutionChainId,
        pokemons: enrichWithCollected(line, collectedMap, {}),
    };
};

export const PokemonService = {
    find,
    all,
    allByPokedex,
    countAllByPokedex,
    allByPokedexCollection,
    countAllByPokedexCollection,
    groupByEvolutionChain,
    countGroupByEvolutionChain,
    getEvolutionChainIds,
    allEvolutionChains,
    getPokemons,
    getEvolutionCondition,
    getEvolutionConditions,
    getEvolutionTree,
    evolutionLineInCollection,
}
