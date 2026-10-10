import { CollectionModel } from './collection.model';
import { PokemonFromCollectionModel } from './pokemon/pokemonFromCollection.model';
import { DynamaxPokemonModel } from '../go/dynamax/dynamaxPokemon.model';
import { ShadowPokemonModel } from '../go/shadow/shadowPokemon.model';
import { findPokemonById } from '../pokemon/api/pokemonApi.service';
import { buildCustomMatcher, isCustomCollection } from './collection.custom';

/**
 * Cómo viene UN pokémon en TODAS las colecciones del usuario.
 *
 * Es la vuelta al revés de lo que hace el resto de la app: las pantallas de
 * colección arrancan de una colección y listan sus pokémon; acá se arranca de un
 * pokémon y se listan sus colecciones.
 *
 * ─── Por qué devuelve colecciones donde el pokémon no está ───────────────────
 * No las devuelve. Una colección de Kanto no tiene nada que decir sobre
 * Miraidon: sin el filtro, el detalle de cualquier pokémon moderno sería una
 * lista de "pendiente" en colecciones donde nunca va a poder marcarse. Eso es
 * `applies`, y se resuelve igual que lo resuelve cada listado:
 *
 *   · por generación ... el pokémon es de esa generación o anterior
 *   · por pokédex ..... el nombre está entre las entradas de la pokédex
 *   · shadow/dynamax .. el id está en la lista correspondiente de GO
 *   · personalizada ... el usuario lo eligió (o eligió su especie)
 */

type Applicability = (pokemonId: number, pokemonName: string, generation: number, specieId?: number) => Promise<boolean> | boolean;

const buildAppliesChecker = async (collections: any[]): Promise<Map<string, Applicability>> => {
    const checkers = new Map<string, Applicability>();

    /* Las listas de GO y las pokédex se traen UNA vez para todas las colecciones
       que las necesiten, no una vez por colección. */
    const needsShadow = collections.some((collection) => collection.type === 'shadow');
    const needsDynamax = collections.some((collection) => collection.type === 'dynamax');
    const pokedexIds = [...new Set(collections.filter((collection) => !isCustomCollection(collection)).map((collection) => collection.pokedexId).filter((id) => id !== undefined && id !== null))];

    const shadowIds = needsShadow
        ? new Set((await ShadowPokemonModel.find({}).lean()).map((doc: any) => String(doc.id)))
        : new Set<string>();
    const dynamaxIds = needsDynamax
        ? new Set((await DynamaxPokemonModel.find({}).lean()).map((doc: any) => String(doc.id)))
        : new Set<string>();

    const pokedexNames = new Map<number, Set<string>>();
    if (pokedexIds.length > 0) {
        const { PokedexService } = await import('../pokedex/pokedex.service');
        await Promise.all(pokedexIds.map(async (pokedexId: number) => {
            try {
                const pokedex = await PokedexService.getPokedexById(pokedexId);
                pokedexNames.set(pokedexId, new Set(pokedex.entries.map((entry: any) => entry.name.toLowerCase())));
            } catch (e) {
                /* Una pokédex que no responde no puede hacer desaparecer la
                   colección entera del detalle: se la deja pasar. */
                pokedexNames.set(pokedexId, null as unknown as Set<string>);
            }
        }));
    }

    for (const collection of collections) {
        const id = String(collection._id);
        if (isCustomCollection(collection)) {
            const matches = buildCustomMatcher(collection.pokemonIds);
            checkers.set(id, (pokemonId, _pokemonName, _generation, specieId) => matches({id: pokemonId, specieId}));
        } else if (collection.type === 'shadow') {
            checkers.set(id, (pokemonId) => shadowIds.has(String(pokemonId)));
        } else if (collection.type === 'dynamax') {
            checkers.set(id, (pokemonId) => dynamaxIds.has(String(pokemonId)));
        } else if (collection.pokedexId !== undefined && collection.pokedexId !== null) {
            const names = pokedexNames.get(collection.pokedexId);
            checkers.set(id, (_pokemonId, pokemonName) => !names || names.has(pokemonName.toLowerCase()));
        } else if (collection.generation) {
            checkers.set(id, (_pokemonId, _pokemonName, generation) => generation <= collection.generation);
        } else {
            checkers.set(id, () => true);
        }
    }

    return checkers;
};

/** Las variantes de colección de un registro, que en base pueden ser objeto o array. */
const getVariantStatuses = (collected: any): Record<string, string> => {
    if (!collected?.variants) return {};
    if (Array.isArray(collected.variants)) return collected.variants[0] || {};
    return collected.variants;
};

export const getPokemonStatusByCollection = async (userId: string, pokemonId: number) => {
    const pokemon = await findPokemonById(pokemonId);
    if (!pokemon) return [];

    const collections = await CollectionModel.find({ userId }).lean();
    if (collections.length === 0) return [];

    const [collected, applies] = await Promise.all([
        PokemonFromCollectionModel.find({ userId, id: pokemonId }).lean(),
        buildAppliesChecker(collections),
    ]);

    const byCollection = new Map<string, any[]>();
    for (const record of collected as any[]) {
        const key = String(record.collectionId);
        if (!byCollection.has(key)) byCollection.set(key, []);
        byCollection.get(key)!.push(record);
    }

    const result = await Promise.all(collections.map(async (collection: any) => {
        const id = String(collection._id);
        const checker = applies.get(id);
        const belongs = checker ? await checker(pokemonId, pokemon.name, pokemon.generation, pokemon.specieId) : true;

        const entries = (byCollection.get(id) || []).map((record: any) => ({
            variant: record.variant || 'normal',
            gender: record.gender || 'male',
            form: record.form || null,
            /* Sin registro no hay estado: el pendiente lo pone el consumidor, que
               es lo mismo que hacen los listados de colección. */
            status: record.status || 'pending',
            quantity: record.quantity || 0,
            observations: record.observations || [],
            isFromGo: !!record.isFromGo,
            alpha: !!record.alpha,
            variantStatuses: getVariantStatuses(record),
        }));

        return {
            collectionId: id,
            name: collection.name,
            description: collection.description,
            type: collection.type || 'normal',
            generation: collection.generation ?? null,
            pokedexId: collection.pokedexId ?? null,
            pokemonIds: collection.pokemonIds ?? [],
            variants: (collection.variants || []).map((variant: any) => ({
                type: variant.type,
                name: variant.name,
                description: variant.description,
            })),
            applies: belongs,
            entries,
        };
    }));

    /* Primero las que aplican; dentro de cada grupo, por nombre. */
    return result.sort((a, b) => {
        if (a.applies !== b.applies) return a.applies ? -1 : 1;
        return String(a.name).localeCompare(String(b.name));
    });
};

export const CollectionPokemonStatusService = {
    getPokemonStatusByCollection,
};
