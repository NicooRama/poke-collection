import {useMemo} from 'react';
import {useQueries, useQuery} from 'react-query';
import {CollectionService} from '../collection.service';
import {Collection, PokemonFromCollection} from '../collection.interface';
import {DynamaxPokemonService} from '../../pokemon-go/dynamax/dynamaxPokemon.service';
import {ShadowPokemonService} from '../../pokemon-go/shadow/shadowPokemon.service';
import {PokedexService} from '../../pokedexs/pokedex.service';
import {CollectionMembership} from './collectionCompare.utils';

const key = 'collections';

/**
 * Lo cargado en VARIAS colecciones a la vez.
 *
 * `usePokesCollected` sirve para una sola y no se puede llamar en un bucle: la
 * cantidad de colecciones comparadas cambia entre renders y eso rompe el orden
 * de los hooks. `useQueries` recibe la lista y react-query se encarga.
 *
 * La `queryKey` es la MISMA que usa `usePokesCollected` a propósito: así entrar
 * al comparador después de mirar una colección reusa lo que ya está en caché, y
 * marcar un pokémon en el detalle invalida también lo que ve esta pantalla.
 */
export const usePokesCollectedFor = (collectionIds: string[]): [Map<String, PokemonFromCollection>[], boolean] => {
    const results = useQueries(
        collectionIds.map((id) => ({
            queryKey: [key, 'collection', id, 'pokes'],
            queryFn: async () => {
                const data = await CollectionService.pokemons(id);
                const map = new Map<string, PokemonFromCollection>();

                (data || []).forEach((poke: PokemonFromCollection) => {
                    map.set(
                        `${poke.id}-${poke.region}-${poke.variant}-${poke.gender}${poke.form ? `-${poke.form}` : ''}`,
                        poke);
                });
                return map;
            },
            enabled: !!id,
        })),
    );

    return [
        results.map((result) => (result.data as Map<String, PokemonFromCollection>) ?? new Map()),
        results.some((result) => result.isLoading),
    ];
};

/**
 * Qué pokémon abarca cada colección comparada.
 *
 * ─── Por qué hace falta pedir algo ───────────────────────────────────────────
 * La generación sale de la colección, pero una colección dynamax o shadow sólo
 * abarca los pokémon de esa lista, y una basada en una pokédex los de sus
 * entradas. Sin esas listas el comparador daba por incluido todo lo de la
 * generación: en una colección Shadow, Ivysaur figuraba como "Faltante" cuando
 * en realidad no existe como oscuro y nunca se va a poder conseguir.
 *
 * ─── Por qué no es caro ──────────────────────────────────────────────────────
 * Es un pedido por TIPO, no por pokémon ni por fila, y sólo si hay alguna
 * colección de ese tipo entre las comparadas. Las claves son las mismas que usan
 * las pantallas de dynamax, de oscuros y de pokédex, así que se comparte la
 * caché con ellas en las dos direcciones.
 */
export const useCollectionMemberships = (collections: Collection[]): [CollectionMembership[], boolean] => {
    const needsDynamax = collections.some((collection) => collection.type === 'dynamax');
    const needsShadow = collections.some((collection) => collection.type === 'shadow');

    /* Las mismas claves que `useDynamaxPokemons` / `useShadowPokemons` cuando no
       hay filtro por nombre, que es el caso acá. */
    const dynamax = useQuery(['dynamaxPokemons', {filters: {}}], () => DynamaxPokemonService.all({sort: 'number'}), {
        enabled: needsDynamax,
    });

    const shadow = useQuery(['shadowPokemons', {filters: {}}], () => ShadowPokemonService.all({sort: 'number'}), {
        enabled: needsShadow,
    });

    /* Una pokédex por colección que se base en una; `useQueries` porque cuántas
       son cambia entre renders. Misma clave que `usePokedex`. */
    const pokedexIds = collections
        .filter((collection) => !collection.pokemonIds?.length)
        .map((collection) => collection.pokedexId)
        .filter((id): id is number => !!id);

    const pokedexes = useQueries(
        [...new Set(pokedexIds)].map((id) => ({
            queryKey: ['pokedexes', String(id)],
            queryFn: () => PokedexService.find(String(id)),
        })),
    );

    const byPokedexId = useMemo(() => {
        const map = new Map<number, Set<string> | undefined>();
        [...new Set(pokedexIds)].forEach((id, index) => {
            const entries = (pokedexes[index]?.data as {entries?: {name: string}[]})?.entries;
            map.set(id, entries
                ? new Set(entries.map((entry) => entry.name.toLowerCase()))
                : undefined);
        });
        return map;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pokedexIds.join(','), pokedexes.map((result) => result.dataUpdatedAt).join(',')]);

    const dynamaxIds = useMemo(
        () => new Set(((dynamax.data ?? []) as {id: number}[]).map((poke) => Number(poke.id))),
        [dynamax.data]);

    const shadowIds = useMemo(
        () => new Set(((shadow.data ?? []) as {id: number}[]).map((poke) => Number(poke.id))),
        [shadow.data]);

    /* Memorizado porque de esto cuelgan las líneas que se dibujan: un array nuevo
       en cada render volvería a recorrer el catálogo entero al mover el filtro. */
    const memberships = useMemo(() => collections.map((collection): CollectionMembership => {
        if (collection.pokemonIds?.length) {
            return {kind: 'picked', ids: new Set(collection.pokemonIds.map(Number))};
        }
        if (collection.type === 'dynamax') {
            return dynamax.data ? {kind: 'ids', ids: dynamaxIds} : {kind: 'pending'};
        }
        if (collection.type === 'shadow') {
            return shadow.data ? {kind: 'ids', ids: shadowIds} : {kind: 'pending'};
        }
        if (collection.pokedexId) {
            const names = byPokedexId.get(collection.pokedexId);
            return names ? {kind: 'names', names} : {kind: 'pending'};
        }
        return {kind: 'generation'};
    }), [collections, dynamax.data, shadow.data, dynamaxIds, shadowIds, byPokedexId]);

    const loading = (needsDynamax && dynamax.isLoading)
        || (needsShadow && shadow.isLoading)
        || pokedexes.some((result) => result.isLoading);

    return [memberships, loading];
};
