import {Collection, CollectionVariant, Pokemon, PokemonFromCollection, PokemonVariant} from '../collection.interface';
import {Status} from '../../groups/group.interface';

/**
 * Derivaciones de la comparación entre colecciones.
 *
 * Igual que en `game.compare`, acá no hay pedidos: la pantalla trae el catálogo
 * de pokémon y lo cargado de cada colección, y todo el cruce se hace en memoria
 * para que cambiar de pokémon o de variante no dispare un request.
 */

export const COMPARE_URL = '/colecciones/comparar';

/**
 * Qué se está comparando vive en la query (`?colecciones=a,b&pokemon=25`) para
 * que la comparación sobreviva al refresh y se pueda compartir el link, igual
 * que en el comparador de juegos.
 */
export const COLLECTIONS_PARAM = 'colecciones';
export const POKEMON_PARAM = 'pokemon';

/** Con menos de dos no hay nada que comparar. */
export const MIN_COMPARED_COLLECTIONS = 2;

export const compareUrlFor = (collectionIds: string[], pokemonId?: number) => {
    const params = new URLSearchParams();
    if (collectionIds.length) params.set(COLLECTIONS_PARAM, collectionIds.join(','));
    if (pokemonId) params.set(POKEMON_PARAM, String(pokemonId));
    const query = params.toString();
    return query ? `${COMPARE_URL}?${query}` : COMPARE_URL;
};

export const parseIds = (raw: string | null): string[] =>
    [...new Set((raw ?? '').split(',').map((id) => id.trim()).filter(Boolean))];

/**
 * La línea evolutiva de un pokémon: todos los que comparten su cadena.
 *
 * El orden es por `specieId` y no por `id`: las formas alternativas comparten
 * especie y quedarían intercaladas entre las etapas, rompiendo la lectura
 * "primera → segunda → tercera".
 */
export const evolutionLineOf = (pokemons: Pokemon[], pokemon?: Pokemon): Pokemon[] => {
    if (!pokemon?.evolutionChainId) return pokemon ? [pokemon] : [];

    return pokemons
        .filter((candidate) => candidate.evolutionChainId === pokemon.evolutionChainId)
        .sort((a, b) => a.specieId - b.specieId || a.id - b.id);
};

/**
 * La clave con la que `usePokesCollected` indexa lo cargado.
 *
 * Se arma acá y no a mano en cada lugar porque el formato lo decide ese hook, y
 * cualquier diferencia de una coma devuelve `undefined` en silencio — que se ve
 * igual que "no lo tenés".
 */
export const collectedKey = (pokemon: Pokemon, variant: PokemonVariant) =>
    `${pokemon.id}-${pokemon.region}-${variant}-${pokemon.gender}${pokemon.form ? `-${pokemon.form}` : ''}`;

export interface VariantState {
    variant: CollectionVariant;
    status: Status;
}

/**
 * En qué situación está un pokémon dentro de una colección.
 *
 * `outside` no es lo mismo que `pending`: uno dice "esta colección no lo
 * incluye" y el otro "lo incluye y te falta". Mostrarlos igual haría parecer que
 * a una colección de Kanto le faltan los pokémon de Johto.
 */
export type CellState =
    | {kind: 'outside'}
    | {kind: 'unknown'}
    | {kind: 'tracked'; status: Status; quantity: number; variants: VariantState[]};

/**
 * El estado de cada variante que define la colección.
 *
 * Las variantes son por colección, no globales: una puede seguir oscuro y
 * afortunado y otra no seguir ninguna. Por eso se recorren las de la colección y
 * no las del registro — así una variante que la colección define pero el pokémon
 * todavía no tiene aparece como faltante en vez de desaparecer.
 */
const variantStatesOf = (collection: Collection, record?: PokemonFromCollection): VariantState[] =>
    (collection.variants ?? []).map((variant) => ({
        variant,
        status: (record?.variants?.[variant.type] as Status) || ('pending' as Status),
    }));

/**
 * Si la colección abarca a este pokémon.
 *
 * Con `generation` se puede saber: es la misma regla que aplica el backend
 * (`pokemons.filter(p => p.generation <= generation)`). Una colección basada en
 * una pokédex no se puede resolver sin pedir esa pokédex, así que en ese caso se
 * devuelve `unknown` en vez de inventar un "faltante".
 */
const covers = (collection: Collection, pokemon: Pokemon): boolean | 'unknown' => {
    if (collection.pokedexId) return 'unknown';
    if (!collection.generation) return true;
    return pokemon.generation <= collection.generation;
};

export const cellStateOf = (
    collection: Collection,
    collected: Map<String, PokemonFromCollection>,
    pokemon: Pokemon,
    variant: PokemonVariant,
): CellState => {
    const record = collected.get(collectedKey(pokemon, variant));
    if (record?.status) {
        return {
            kind: 'tracked',
            status: record.status,
            quantity: record.quantity ?? 0,
            variants: variantStatesOf(collection, record),
        };
    }

    const coverage = covers(collection, pokemon);
    if (coverage === 'unknown') return {kind: 'unknown'};
    if (!coverage) return {kind: 'outside'};

    /* La colección lo incluye pero no hay registro: es un faltante, y sus
       variantes también. */
    return {
        kind: 'tracked',
        status: 'pending' as Status,
        quantity: 0,
        variants: variantStatesOf(collection),
    };
};

/** Se considera conseguido lo que está en mano, no lo que está en camino. */
export const isOwned = (state: CellState) =>
    state.kind === 'tracked' && (state.status === 'owned' || state.status === 'perfect');

export interface CollectionLineSummary {
    collection: Collection;
    owned: number;
    /** Cuántos de la línea abarca esta colección. */
    total: number;
}

export const summarize = (
    line: Pokemon[],
    collections: Collection[],
    collectedByCollection: Map<String, PokemonFromCollection>[],
    variant: PokemonVariant,
): CollectionLineSummary[] =>
    collections.map((collection, index) => {
        const states = line.map((pokemon) =>
            cellStateOf(collection, collectedByCollection[index] ?? new Map(), pokemon, variant));

        return {
            collection,
            owned: states.filter(isOwned).length,
            total: states.filter((state) => state.kind !== 'outside').length,
        };
    });
