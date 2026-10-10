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
 * Qué colecciones se comparan vive en la query (`?colecciones=a,b`) para que la
 * comparación sobreviva al refresh y se pueda compartir el link, igual que en el
 * comparador de juegos.
 *
 * El filtro por nombre NO: es transitorio y se resuelve sobre datos que ya están
 * en memoria, igual que en el resto de los listados de la app.
 */
export const COLLECTIONS_PARAM = 'colecciones';

/** Con menos de dos no hay nada que comparar. */
export const MIN_COMPARED_COLLECTIONS = 2;

export const parseIds = (raw: string | null): string[] =>
    [...new Set((raw ?? '').split(',').map((id) => id.trim()).filter(Boolean))];

/**
 * Qué pokémon abarca una colección, además de su generación.
 *
 * El servidor lo define en un solo lugar (`collection.export.service`,
 * `getCollectionPokemon`): la generación recorta, y encima de eso una colección
 * dynamax o shadow se queda con los ids de esa lista, y una basada en una
 * pokédex con los nombres de sus entradas. Acá se replica esa misma regla, así
 * que lo que el comparador considera "de la colección" es lo mismo que muestra
 * el detalle.
 *
 * `pending` sale de esa lista mientras se está trayendo: hasta saber qué abarca
 * una colección shadow, decir "te falta" sería inventar.
 */
export type CollectionMembership =
    | {kind: 'generation'}
    | {kind: 'ids'; ids: Set<number>}
    | {kind: 'names'; names: Set<string>}
    /* Personalizada: el id elegido o, si se eligió la especie, cualquiera de sus formas. */
    | {kind: 'picked'; ids: Set<number>}
    | {kind: 'pending'};

/** La generación no depende de ninguna lista: recorta siempre. */
const withinGeneration = (collection: Collection, pokemon: Pokemon) =>
    !collection.generation || pokemon.generation <= collection.generation;

/**
 * Si la colección abarca a este pokémon: `false` es "no existe en esta
 * colección" y `'unknown'` es "todavía no lo sé".
 *
 * La distinción importa: `false` es un dato tan válido como un estado —una
 * colección de Kanto NO tiene a Ivysaur en versión oscura porque no existe— y
 * mostrarlo como faltante hacía que la colección pareciera incompleta por
 * pokémon que nunca va a poder tener.
 */
export const covers = (
    collection: Collection,
    membership: CollectionMembership,
    pokemon: Pokemon,
): boolean | 'unknown' => {
    if (membership.kind === 'pending') return 'unknown';
    if (!withinGeneration(collection, pokemon)) return false;

    if (membership.kind === 'ids') return membership.ids.has(Number(pokemon.id));
    if (membership.kind === 'picked') {
        return membership.ids.has(Number(pokemon.id)) || membership.ids.has(Number(pokemon.specieId));
    }
    /* Por nombre y no por id, igual que el servidor: las entradas de una pokédex
       son especies, y así las formas de una especie entran con ella. */
    if (membership.kind === 'names') return membership.names.has(pokemon.name.toLowerCase());
    return true;
};

/**
 * Todas las líneas evolutivas que abarcan las colecciones comparadas.
 *
 * Es lo que se muestra por defecto: la pantalla arranca con todo a la vista y el
 * buscador sirve para llegar a una línea, no para que aparezca algo. Antes sin
 * buscar no se veía nada, que obligaba a saber de antemano qué querías mirar.
 *
 * Una línea entra si ALGUNA de las colecciones la abarca: comparar una de Kanto
 * con una de Johto tiene que mostrar las dos regiones, con "No existe" donde no
 * corresponda.
 */
export const linesOf = (
    pokemons: Pokemon[],
    collections: Collection[],
    memberships: CollectionMembership[],
): Pokemon[][] => {
    const byChain = new Map<number, Pokemon[]>();

    pokemons.forEach((pokemon) => {
        const included = collections.some((collection, index) =>
            covers(collection, memberships[index] ?? {kind: 'pending'}, pokemon) !== false);
        if (!included) return;

        const chain = pokemon.evolutionChainId ?? -pokemon.id;
        if (!byChain.has(chain)) byChain.set(chain, []);
        byChain.get(chain)!.push(pokemon);
    });

    return [...byChain.values()]
        .map((line) => line.sort((a, b) => a.specieId - b.specieId || a.id - b.id))
        /* Por el primero de cada línea: es el orden en que uno espera recorrer
           una pokédex. */
        .sort((a, b) => a[0].specieId - b[0].specieId);
};

/** Deja las líneas donde algún pokémon coincide, con la línea ENTERA. */
export const filterLines = (lines: Pokemon[][], query: string): Pokemon[][] => {
    const needle = query.trim().toLowerCase();
    if (!needle) return lines;

    return lines.filter((line) => line.some((pokemon) =>
        pokemon.name.toLowerCase().includes(needle) ||
        String(pokemon.specieId) === needle ||
        String(pokemon.id) === needle));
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

export const cellStateOf = (
    collection: Collection,
    membership: CollectionMembership,
    collected: Map<String, PokemonFromCollection>,
    pokemon: Pokemon,
    variant: PokemonVariant,
): CellState => {
    /*
     * Lo marcado gana sobre lo que diga la membresía: si quedó un registro de
     * cuando la colección abarcaba a este pokémon, esconderlo sería perder un
     * dato del usuario sin avisar.
     */
    const record = collected.get(collectedKey(pokemon, variant));
    if (record?.status) {
        return {
            kind: 'tracked',
            status: record.status,
            quantity: record.quantity ?? 0,
            variants: variantStatesOf(collection, record),
        };
    }

    const coverage = covers(collection, membership, pokemon);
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
    /** Cuántos de los que se están viendo abarca esta colección. */
    total: number;
}

export const summarize = (
    lines: Pokemon[][],
    collections: Collection[],
    memberships: CollectionMembership[],
    collectedByCollection: Map<String, PokemonFromCollection>[],
    variant: PokemonVariant,
): CollectionLineSummary[] =>
    collections.map((collection, index) => {
        const states = lines.flat().map((pokemon) => cellStateOf(
            collection,
            memberships[index] ?? {kind: 'pending'},
            collectedByCollection[index] ?? new Map(),
            pokemon,
            variant));

        return {
            collection,
            owned: states.filter(isOwned).length,
            total: states.filter((state) => state.kind !== 'outside').length,
        };
    });
