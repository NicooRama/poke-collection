import {useInfiniteQuery, useMutation, useQuery, useQueryClient} from "react-query";
import {AxiosResponse} from "axios";
import {deleteUndefinedProps, objectToQueryParam, ObjectUtils} from "@consus/js-utils";
import {TomyVariant} from "./tomyVariant.interface";
import {TomyVariantService} from "./tomyVariant.service";
import {NotifierService} from "../shared/notifier.service";
import {TomyVariantMessages} from "./tomyVariant.messages";

const key = 'tomyVariants';

export interface TomyVariantFilters {
    region?: string;
    search?: string;
    pokemonNumber?: number | null;
}

const buildParams = ({region, search, pokemonNumber}: TomyVariantFilters) => {
    const filters: any = deleteUndefinedProps({
        region: region || undefined,
        pokemonName: search ? `contains:${search}` : undefined,
        pokemonNumber: pokemonNumber ?? undefined,
    });
    return deleteUndefinedProps({
        filters: !ObjectUtils.isEmpty(filters) ? objectToQueryParam(filters) : undefined,
        sort: 'pokemonNumber',
    });
};

export interface InfiniteTomyVariants {
    items: TomyVariant[];
    loading: boolean;
    /** Hay una página en vuelo. Para el "Cargando más…". */
    fetching: boolean;
    /**
     * Quedan páginas por traer.
     *
     * Es lo que corta el bucle del scroll infinito: sin esto, mientras el
     * centinela siga a la vista se seguiría pidiendo la página siguiente para
     * siempre.
     */
    hasNextPage: boolean;
    fetchNextPage: () => void;
}

/**
 * Devuelve un objeto y no una tupla porque son cinco valores: `[items, loading,
 * fetching, hasNextPage, fetchNextPage]` obliga a contar posiciones en cada uso.
 */
export const useInfiniteTomyVariants = (filters: TomyVariantFilters): InfiniteTomyVariants => {
    const params = buildParams(filters);

    const {data, isLoading, isFetching, fetchNextPage, hasNextPage} = useInfiniteQuery(
        [key, {params}],
        ({pageParam = 1}) => TomyVariantService.allPaginated(pageParam, params),
        {
            getPreviousPageParam: (firstPage) => firstPage.prevPage ?? undefined,
            getNextPageParam: (lastPage) => lastPage.nextPage ?? undefined,
        },
    );

    const pages = (data?.pages || []) as any[];
    const items: TomyVariant[] = pages.length > 0 ? pages.map((page) => page.items).flat() : [];

    return {
        items,
        loading: isLoading,
        fetching: isFetching,
        hasNextPage: !!hasNextPage,
        fetchNextPage: fetchNextPage || (() => {}),
    };
};

export const useTomyVariant = (id: string): [TomyVariant | undefined, boolean] => {
    const {data, isLoading} = useQuery([key, id], () => {
        if (!id) return Promise.resolve(undefined);
        return TomyVariantService.find(id);
    });
    return [data, isLoading];
};

export const useSaveTomyVariant = (): [(values: TomyVariant) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient();
    const mutation = useMutation(TomyVariantService.create, {
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: [key]});
            NotifierService.showSuccess(TomyVariantMessages.SAVE_SUCCESS);
        },
        onError: async () => {
            NotifierService.showError(TomyVariantMessages.SAVE_ERROR);
        },
    });
    return [mutation.mutateAsync, mutation.isLoading];
};

export const useUpdateTomyVariant = (): [(values: TomyVariant) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient();
    const mutation = useMutation(TomyVariantService.update, {
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: [key]});
            NotifierService.showSuccess(TomyVariantMessages.UPDATE_SUCCESS);
        },
        onError: async () => {
            NotifierService.showError(TomyVariantMessages.UPDATE_ERROR);
        },
    });
    return [mutation.mutateAsync, mutation.isLoading];
};

export const useRemoveTomyVariant = (): [(id: string) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient();
    const mutation = useMutation(TomyVariantService.delete, {
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: [key]});
        },
        onError: async () => {
            NotifierService.showError(TomyVariantMessages.REMOVE_ERROR);
        },
    });
    return [mutation.mutateAsync, mutation.isLoading];
};
