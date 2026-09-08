import {useInfiniteQuery, useMutation, useQuery, useQueryClient} from "react-query";
import {calculatePosition, GroupService, groupsPerPage} from "./group.service";
import {Group, Status, Summary, typeList} from "./group.interface";
import {AxiosResponse} from "axios";
import {GroupMessages} from "./group.messages";
import {deleteUndefinedProps, objectToQueryParam, ObjectUtils} from "@consus/js-utils";
import {useQueryParams, useQueryParamValue} from "../core/router.hooks";
import {stringToBoolean} from "@consus/js-utils";
import {NotifierService} from "../shared/notifier.service";

const key = 'groups';
const summaryKey = 'summary';

export const useSummary = (): [Summary, boolean] => {
    const {data, isFetching} = useQuery([summaryKey], GroupService.summary);
    return [data || {total: 0, pending: 0, owned: 0, shipped: 0}, isFetching]
}

export const useGroupParams = () => {
    let {name, status, original, vintage, box, bootleg, page} = useQueryParams();
    const filters: any = deleteUndefinedProps({
        'pokemons.name': name ? `contains:${name}` : undefined,
        'pokemons.status': status || undefined,
        'pokemons.isOriginal': original || undefined,
        'pokemons.isVintage': vintage || undefined,
        'pokemons.withBox': box || undefined,
        'pokemons.isBootLeg': bootleg || undefined,
    });

    const pageParam = !page ? 1 : Number(page);

    const params: any = deleteUndefinedProps({
        filters: !ObjectUtils.isEmpty(filters) ? objectToQueryParam(filters) : undefined,
        sort: 'order',
        limit: groupsPerPage,
    });

    return {pageParam, params}
}

export interface InfiniteGroups {
    items: Group[];
    loading: boolean;
    /** Hay una página en vuelo. */
    fetching: boolean;
    /**
     * Quedan páginas por traer.
     *
     * Es lo que corta el bucle del scroll infinito: la pantalla encadena pedidos
     * mientras el centinela siga a la vista, y esto le dice cuándo parar.
     */
    hasNextPage: boolean;
    fetchNextPage: () => void;
}

export const useInfiniteGroups = (): InfiniteGroups => {
    const {params} = useGroupParams();

    const {
        data,
        isLoading,
        isFetching,
        fetchNextPage,
        hasNextPage,
    } = useInfiniteQuery([key, {params}],
        ({pageParam = 1}) => GroupService.allPaginated(pageParam, params),
        {
            getPreviousPageParam: (firstPage) => firstPage.prevPage ?? undefined,
            getNextPageParam: (lastPage) => lastPage.nextPage ?? undefined,
        },
    );

    const pages = (data?.pages || []) as any[];
    const items: Group[] = pages.length > 0 ? pages.map(page => page.items).flat() : [];

    return {
        items,
        loading: isLoading,
        fetching: isFetching,
        hasNextPage: !!hasNextPage,
        fetchNextPage: fetchNextPage || (() => {}),
    };
};

export const useGroup = (id: string): [Group, boolean, boolean] => {
    const {data, isError, isLoading} = useQuery([key, id], () => {
        if (!id) return Promise.resolve(null)
        return GroupService.find(id)
    });
    return [data, isLoading, isError]
}

export const useUpdateGroup = (): [(values: any) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient();
    const mutation = useMutation(GroupService.update, {
        onSuccess: async (res) => {
            queryClient.invalidateQueries({queryKey: [key]});
            NotifierService.showSuccess(res.data.message);
        },
        onError: async () => {
            NotifierService.showError(GroupMessages.UPDATE_ERROR);
        }
    })
    return [mutation.mutateAsync, mutation.isLoading];
};

const updateGroup = (queryData: { pages: { items: Group[] }[] }, updatedGroup: Group) => {
    const pages = queryData.pages;
    for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        const index = page.items.findIndex((group: Group) => group._id === updatedGroup._id);
        if (index >= 0) {
            page.items[index] = updatedGroup;
            calculatePosition(page.items[index]);
            break;
        }
    }
    return queryData;
}

export const useUpdatePokemon = (): [(values: any) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient();
    const mutation = useMutation(({groupId, pokemon}: any) => GroupService.updatePokemon(groupId, pokemon), {
        onSuccess: async (res, sentData: any) => {
            queryClient.setQueryData(summaryKey, (summary: any) => {
                const prevStatus = sentData.prevPokemonState.status as Status;
                const newStatus = sentData.pokemon.status as Status;
                summary[prevStatus] = summary[prevStatus] - 1;
                summary[newStatus] = summary[newStatus] + 1;
                typeList.forEach((type) => {
                    const prevType = sentData.prevPokemonState[type];
                    const newType = sentData.pokemon[type];
                    if(!prevType && newType) {
                        summary[type] = summary[type] + 1;
                    } else if(prevType && !newType) {
                        summary[type] = summary[type] - 1;
                    }
                })
                return summary;
            });
            //TODO: crear otra "setquery" que sea por estado y actualizar ese grupo en los estados
            queryClient.invalidateQueries({
                predicate: query => {
                    const partOne = query?.queryKey[0];
                    const partTwo = (query?.queryKey[1] as any)?.params?.filters;
                    const statusToken = 'pokemons.status';
                    return partOne && partTwo && partTwo.includes(statusToken);
                }
            });
            //TODO: agregar para que no modifique las query con estado
            queryClient.setQueriesData({
                predicate: query => {
                    return query.queryKey[0] === key
                }
            }, (queryData: any) => {
                return updateGroup(queryData, res.data)
            });
            NotifierService.showSuccess(res.message);
        },
        onError: async () => {
            NotifierService.showError(GroupMessages.UPDATE_ERROR);
        }
    })
    return [mutation.mutateAsync, mutation.isLoading];
};

export const useSearchedName = () => {
    const name = (useQueryParamValue('name') as string) || '';
    return name.split('|').join(',');
}

export const useSearchedObservation = () => {
    return (useQueryParamValue('observations') as string)?.replace('contains:', '') || '';
}

export const useHasFemaleVariant = () => {
    const value = (useQueryParamValue('hasFemaleVariant') as string) || '';
    return value.toLowerCase() === 'true';
}

export const useFiltersSelected = () => (
    {
        status: useQueryParamValue('status'),
        original: stringToBoolean(useQueryParamValue('original') as string),
        vintage: stringToBoolean(useQueryParamValue('vintage') as string),
        box: stringToBoolean(useQueryParamValue('box') as string),
        bootleg: stringToBoolean(useQueryParamValue('bootleg') as string),
    }
)
