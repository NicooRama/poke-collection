import { useMutation, useQuery, useQueryClient } from 'react-query';
import { DynamaxPokemon } from './dynamaxPokemon.interface';
import { DynamaxPokemonService } from './dynamaxPokemon.service';
import { NotifierService } from '../../shared/notifier.service';
import { DynamaxPokemonMessages } from './dynamaxPokemon.messages';
import { AxiosResponse } from 'axios';
import { deleteUndefinedProps, objectToQueryParam } from '@consus/js-utils';
import { useQueryParams } from '../../core/router.hooks';
import { ObjectUtils } from '@consus/js-utils';

const key = 'dynamaxPokemons';

export const useDynamaxPokemon = (id: string): [DynamaxPokemon, boolean] => {
    const { data, isLoading } = useQuery([key, id], () => {
        if (!id) return Promise.resolve(null);
        return DynamaxPokemonService.find(id);
    });
    return [data, isLoading];
};

export const useSaveDynamaxPokemon = (): [(values: any) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient();
    const mutation = useMutation(DynamaxPokemonService.create, {
        onSuccess: async () => {
            queryClient.invalidateQueries({ queryKey: [key] });
        },
        onError: async (error: any) => {
            const invalidBodyAttributes = error?.response?.data?.invalidBodyAttributes;
            if (
                invalidBodyAttributes?.length >= 0 &&
                invalidBodyAttributes[0].reason === 'is already in use'
            ) {
                NotifierService.showError(DynamaxPokemonMessages.NAME_ALREADY_IN_USE);
                return;
            }
            NotifierService.showError(DynamaxPokemonMessages.SAVE_ERROR);
        },
    });
    return [mutation.mutateAsync, mutation.isLoading];
};

export const useRemoveDynamaxPokemon = (): [(id: string) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient();
    const mutation = useMutation(DynamaxPokemonService.delete, {
        onSuccess: async (_, id) => {
            await queryClient.invalidateQueries({
                predicate: (query) => query.queryKey[0] === key && query.queryKey[1] !== id,
            });
        },
        onError: async () => {
            NotifierService.showError(DynamaxPokemonMessages.REMOVE_ERROR);
        },
    });
    return [mutation.mutateAsync, mutation.isLoading];
};

export const useUpdateDynamaxPokemon = (): [(values: any) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient();
    const mutation = useMutation(DynamaxPokemonService.update, {
        onSuccess: async () => {
            queryClient.invalidateQueries({ queryKey: [key] });
        },
        onError: async (error: any) => {
            const invalidBodyAttributes = error?.response?.data?.invalidBodyAttributes;
            if (
                invalidBodyAttributes?.length >= 0 &&
                invalidBodyAttributes[0].reason === 'is already in use'
            ) {
                NotifierService.showError(DynamaxPokemonMessages.NAME_ALREADY_IN_USE);
                return;
            }
            NotifierService.showError(DynamaxPokemonMessages.UPDATE_ERROR);
        },
    });
    return [mutation.mutateAsync, mutation.isLoading];
};

export const useDynamaxPokemons = () => {
    const { name } = useQueryParams();
    const filters: any = deleteUndefinedProps({
        name: name || undefined,
    });

    const params: any = deleteUndefinedProps({
        filters: !ObjectUtils.isEmpty(filters) ? objectToQueryParam(filters) : undefined,
        sort: 'number',
    });

    const { data, isLoading } = useQuery([key, { filters }], () =>
        DynamaxPokemonService.all(params)
    );
    return [data || [], isLoading];
}; 