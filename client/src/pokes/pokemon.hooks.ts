import {useQueryParams} from "@consus/react-ui";
import {deleteUndefinedProps, objectToQueryParam, ObjectUtils} from "@consus/js-utils";
import {useQuery, useInfiniteQuery} from "react-query";
import {getByPokedex, getGroupByEvolutionChain, getPokemons, getRegions} from "./pokemon.service";
import {useCollection} from "../collections/collection.hooks";
import {useParams} from "react-router-dom";
import {Pokemon, PokemonGroup} from "../collections/collection.interface";

const key = 'collections';
const pokesByIdsKey = 'pokemons';

export const useAllPokemons = () => {
    const {data, isLoading} = useQuery([pokesByIdsKey, 'all'], () => getPokemons());
    return [data || [], isLoading]
}

export const usePokesByIds = (ids: string[]): [{[id: number]: Pokemon}, boolean] => {
    const filters: any = deleteUndefinedProps({
        id: ids.join('|') || undefined,
    });

    const params: any = deleteUndefinedProps({
        filters: !ObjectUtils.isEmpty(filters) ? objectToQueryParam(filters) : undefined,
    })

    const {data, isLoading} = useQuery([pokesByIdsKey, {filters}], () => {
        if (!filters.id) return Promise.resolve([]);
        return getPokemons(params)
    });
    const mapData = data?.reduce((acc: any, item: Pokemon) => {
        acc[item.id] = item;
        return acc;
    }, {}) || {};
    return [mapData, isLoading]
}

export const usePokeParams = () => {
    const {
        name,
        status,
        variant,
        observations,
        ...rest //variants (home, shadow, etc.)
    } = useQueryParams();

    const filters: any = deleteUndefinedProps({
        name: name || undefined,
        status: status || undefined,
        variant: variant || 'normal',
        observations: observations || undefined,
        ...rest
    });

    const params: any = deleteUndefinedProps({
        filters: !ObjectUtils.isEmpty(filters) ? objectToQueryParam(filters) : undefined,
    })

    return {params, filters}
}

/**
 * El resultado de una lista paginada de pokémon.
 *
 * `hasNextPage` es lo que le permite a la pantalla encadenar páginas mientras el
 * centinela del scroll infinito siga a la vista, y saber cuándo parar.
 */
export interface InfinitePokes {
    items: PokemonGroup[];
    loading: boolean;
    fetching: boolean;
    hasNextPage: boolean;
    fetchNextPage: () => void;
}

export const useInfinitePokes = (fetch = true): InfinitePokes => {
    const {id = ''} = useParams<{id: string }>();
    const {params} = usePokeParams();

    if(!fetch) {
        return {items: [], loading: false, fetching: false, hasNextPage: false, fetchNextPage: () => {}};
    }

    const [collection, loadingCollection] = useCollection(id);

    const {
        data,
        isLoading,
        isFetching,
        fetchNextPage,
        hasNextPage,
    } = useInfiniteQuery(
        {
            queryKey: [key, id, 'pokes', {params}],
            queryFn: ({pageParam = 1}) => getByPokedex(collection?._id, collection?.generation!, pageParam, params),
            enabled: !!collection,
            getPreviousPageParam: (firstPage) => firstPage.prevPage ?? undefined,
            getNextPageParam: (lastPage) => lastPage.nextPage ?? undefined,
        }
    );

    const pages = data?.pages || [];
    const normalizedPages = pages as any[];
    const groups: PokemonGroup[] = normalizedPages.length > 0 ? normalizedPages.map(page => page.items).flat() : [];
    return {
        items: groups,
        loading: isLoading || loadingCollection,
        fetching: isFetching,
        hasNextPage: !!hasNextPage,
        fetchNextPage: fetchNextPage || (() => {}),
    };
}

export const useInfinitePokeChains = (fetch = true): InfinitePokes => {
    const {id = ''} = useParams<{id: string }>();
    const {params} = usePokeParams();

    if(!fetch) {
        return {items: [], loading: false, fetching: false, hasNextPage: false, fetchNextPage: () => {}};
    }

    const [collection, loadingCollection] = useCollection(id);

    const {
        data,
        isLoading,
        isFetching,
        fetchNextPage,
        hasNextPage,
    } = useInfiniteQuery(
        {
            queryKey: [key, id, 'pokes', 'chains', {params}],
            queryFn: ({pageParam = 1}) => getGroupByEvolutionChain(collection?._id, collection?.generation!, pageParam, params),
            enabled: !!collection,
            getPreviousPageParam: (firstPage) => firstPage.prevPage ?? undefined,
            getNextPageParam: (lastPage) => lastPage.nextPage ?? undefined,
        }
    );

    const pages = data?.pages || [];
    const normalizedPages = pages as any[];
    const groups: PokemonGroup[] = normalizedPages.length > 0 ? normalizedPages.map(page => page.items).flat() : [];
    return {
        items: groups,
        loading: isLoading || loadingCollection,
        fetching: isFetching,
        hasNextPage: !!hasNextPage,
        fetchNextPage: fetchNextPage || (() => {}),
    };
}

export const useRegions = () => {
    const {data, isLoading} = useQuery([key, 'regions'], () => getRegions());
    return [data, isLoading]
}
