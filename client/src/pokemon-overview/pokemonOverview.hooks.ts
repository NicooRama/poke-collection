import {useQuery} from 'react-query';
import {Pokemon} from '../collections/collection.interface';
import {getPokemons} from '../pokes/pokemon.service';
import {useLoggedIn} from '../authentication/authentication.hooks';
import {PokemonOverviewService} from './pokemonOverview.service';
import {CollectionStatus, EvolutionTree, PokemonOverview} from './pokemonOverview.interface';

const key = 'pokemon-overview';

/*
 * La misma consulta —y la misma clave de caché— que usa /pokemon-pokeballs: es
 * el dataset entero ordenado por especie. Compartir la clave hace que ir de una
 * pantalla a la otra no vuelva a pedir mil y pico de pokémon.
 */
export const useAllPokemonsSorted = (): [Pokemon[], boolean] => {
    const {data = [], isLoading} = useQuery(['pokes', 'all-sorted'], async () => {
        const pokemons = await getPokemons();
        return [...pokemons].sort((a: Pokemon, b: Pokemon) => a.specieId - b.specieId);
    });
    return [data, isLoading];
};

export const usePokemonOverview = (id: string): [PokemonOverview | undefined, boolean, boolean] => {
    const {data, isLoading, isError} = useQuery([key, id], () => PokemonOverviewService.overview(id), {
        enabled: !!id,
        /* La PokeAPI no cambia en el correr de una sesión. */
        staleTime: Infinity,
    });
    return [data, isLoading, isError];
};

/**
 * Cómo viene el pokémon en cada colección del usuario.
 *
 * Sin sesión no se pide: la pantalla es pública, y la respuesta sería un 401
 * que no tiene nada que mostrar. `enabled` lo apaga en vez de dejarlo fallar.
 */
export const usePokemonCollectionsStatus = (id: string): [CollectionStatus[], boolean] => {
    const isLoggedIn = useLoggedIn();
    const {data = [], isLoading} = useQuery(['collections', 'pokemon-status', id], () => PokemonOverviewService.collectionsStatus(id), {
        enabled: !!id && isLoggedIn,
    });
    return [data, isLoggedIn && isLoading];
};

export const usePokemonEvolutionTree = (id: string): [EvolutionTree | null, boolean] => {
    const {data = null, isLoading} = useQuery([key, id, 'evolution-tree'], () => PokemonOverviewService.evolutionTree(id), {
        enabled: !!id,
        staleTime: Infinity,
    });
    return [data, isLoading];
};
