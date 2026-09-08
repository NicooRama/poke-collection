import { useMutation, useQuery, useQueryClient } from 'react-query';
import { PokemonForm } from './pokemonForm.interface';
import { PokemonFormService } from './pokemonForm.service';
import { NotifierService } from '../shared/notifier.service';
import { PokemonFormMessages } from './pokemonForm.messages';
import { AxiosResponse } from 'axios';
import { deleteUndefinedProps, objectToQueryParam } from '@consus/js-utils';
import { useQueryParams } from '../core/router.hooks';
import { ObjectUtils } from '@consus/js-utils';

const key = 'pokemonForms';

export const usePokemonForm = (id: string): [PokemonForm, boolean] => {
    const { data, isLoading } = useQuery([key, id], () => {
        if (!id) return Promise.resolve(null);
        return PokemonFormService.find(id);
    });
    return [data, isLoading];
};

export const useSavePokemonForm = (): [(values: any) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient();
    const mutation = useMutation(PokemonFormService.create, {
        onSuccess: async () => {
            queryClient.invalidateQueries({ queryKey: [key] });
        },
        onError: async (error: any) => {
            const invalidBodyAttributes = error?.response?.data?.invalidBodyAttributes;
            if (
                invalidBodyAttributes?.length >= 0 &&
                invalidBodyAttributes[0].reason === 'is already in use'
            ) {
                NotifierService.showError(PokemonFormMessages.NAME_ALREADY_IN_USE);
                return;
            }
            NotifierService.showError(PokemonFormMessages.SAVE_ERROR);
        },
    });
    return [mutation.mutateAsync, mutation.isLoading];
};

export const useRemovePokemonForm = (): [(id: string) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient();
    const mutation = useMutation(PokemonFormService.delete, {
        onSuccess: async (_, id) => {
            await queryClient.invalidateQueries({
                predicate: (query) => query.queryKey[0] === key && query.queryKey[1] !== id,
            });
        },
        onError: async () => {
            NotifierService.showError(PokemonFormMessages.REMOVE_ERROR);
        },
    });
    return [mutation.mutateAsync, mutation.isLoading];
};

export const useUpdatePokemonForm = (): [(values: any) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient();
    const mutation = useMutation(PokemonFormService.update, {
        onSuccess: async () => {
            queryClient.invalidateQueries({ queryKey: [key] });
        },
        onError: async (error: any) => {
            const invalidBodyAttributes = error?.response?.data?.invalidBodyAttributes;
            if (
                invalidBodyAttributes?.length >= 0 &&
                invalidBodyAttributes[0].reason === 'is already in use'
            ) {
                NotifierService.showError(PokemonFormMessages.NAME_ALREADY_IN_USE);
                return;
            }
            NotifierService.showError(PokemonFormMessages.UPDATE_ERROR);
        },
    });
    return [mutation.mutateAsync, mutation.isLoading];
};

export const useSyncPokemonForms = (): [() => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient();
    const mutation = useMutation(PokemonFormService.sync, {
        onSuccess: async () => {
            queryClient.invalidateQueries({ queryKey: [key] });
            NotifierService.showSuccess(PokemonFormMessages.SYNC_SUCCESS);
        },
        onError: async () => {
            NotifierService.showError(PokemonFormMessages.SYNC_ERROR);
        },
    });
    return [mutation.mutateAsync, mutation.isLoading];
};

export const usePokemonForms = (): [PokemonForm[], boolean] => {
    const { name } = useQueryParams();
    const filters: any = deleteUndefinedProps({
        name: name || undefined,
    });

    const params: any = deleteUndefinedProps({
        filters: !ObjectUtils.isEmpty(filters) ? objectToQueryParam(filters) : undefined,
        sort: 'pokemonId,order',
    });

    const { data, isLoading } = useQuery([key, { filters }], () =>
        PokemonFormService.all(params)
    );
    return [data || [], isLoading];
};
