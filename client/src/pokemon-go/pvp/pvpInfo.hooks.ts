import {deleteUndefinedProps, objectToQueryParam, ObjectUtils} from "@consus/js-utils";
import {useQueryParams} from "../../core/router.hooks";
import {useInfiniteQuery} from "react-query";
import {PvpInfoService} from "./pvpInfo.service";
import {PokemonPvpInfoGroup} from "./pvpInfo.interface";

const key = 'pvpInfo';

export const usePvpInfoParams = () => {
    const {
        name,
        ...rest //variants (home, shadow, etc.)
    } = useQueryParams();

    const filters: any = deleteUndefinedProps({
        name: name || undefined,
        ...rest
    });

    const params: any = deleteUndefinedProps({
        filters: !ObjectUtils.isEmpty(filters) ? objectToQueryParam(filters) : undefined,
    })

    return {params, filters}
}

export const useInfinitePvpInfoChains = (fetch = true): [PokemonPvpInfoGroup[], boolean, boolean, () => void] => {
    const {params, filters} = usePvpInfoParams();

    if(!fetch) {
        return [[], false, false, () => {}];
    }

    const {
        data,
        isLoading,
        isFetching,
        fetchNextPage,
    } = useInfiniteQuery(
        {
            queryKey: [key, {filters}],
            queryFn: ({pageParam = 1}) => PvpInfoService.getGroupByEvolutionChain(pageParam, params),
            getPreviousPageParam: (firstPage) => firstPage.prevPage ?? undefined,
            getNextPageParam: (lastPage) => lastPage.nextPage ?? undefined,
        }
    );

    const pages = data?.pages || [];
    const normalizedPages = pages as any[];
    const groups: PokemonPvpInfoGroup[] = normalizedPages.length > 0 ? normalizedPages.map(page => page.items).flat() : [];
    const normalizedFetchNextPage = fetchNextPage || (() => {
    });

    return [
        groups,
        isLoading,
        isFetching,
        normalizedFetchNextPage,
    ]
}
