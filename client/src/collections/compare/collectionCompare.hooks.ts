import {useQueries} from 'react-query';
import {CollectionService} from '../collection.service';
import {PokemonFromCollection} from '../collection.interface';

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
