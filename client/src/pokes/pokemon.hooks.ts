import {useQueryParams} from "@consus/react-ui";
import {deleteUndefinedProps, objectToQueryParam, ObjectUtils} from "@consus/js-utils";
import {useInfiniteQuery} from "react-query";
import {getGroupByEvolutionChain} from "./pokemon.service";
import {useCollection} from "../collections/collection.hooks";
import {useParams} from "react-router-dom";
import {PokemonGroup} from "../collections/collection.interface";

const key = 'collections';

export const useInfinitePokes = (): [PokemonGroup[], boolean, boolean, () => void] => {
    const {name, status, variant} = useQueryParams();
    const {id} = useParams<{id: string}>();
    const [collection, loadingCollection] = useCollection(id);

    const filters: any = deleteUndefinedProps({
        name: name || undefined,
        status: status || undefined,
        variant: variant || 'normal'
    });

    const params: any = deleteUndefinedProps({
        filters: !ObjectUtils.isEmpty(filters) ? objectToQueryParam(filters) : undefined,
    })

    const {
        data,
        isLoading,
        isFetching,
        fetchNextPage,
    } = useInfiniteQuery(
        {
            queryKey: [key, {params}],
            queryFn: ({pageParam = 1}) => getGroupByEvolutionChain(collection?._id, collection?.generation, pageParam, params),
            enabled: !!collection,
            getPreviousPageParam: (firstPage) => firstPage.prevPage ?? undefined,
            getNextPageParam: (lastPage) => lastPage.nextPage ?? undefined,
        }
    );

    const pages = data?.pages || [];
    const normalizedPages = pages as any[];
    const groups: PokemonGroup[] = normalizedPages.length > 0 ? normalizedPages.map(page => page.items).flat() : [];
    const normalizedFetchNextPage = fetchNextPage || (() => {
    });

    return [
        groups,
        isLoading || loadingCollection,
        isFetching,
        normalizedFetchNextPage,
    ]
}
