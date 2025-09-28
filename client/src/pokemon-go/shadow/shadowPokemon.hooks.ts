import { useMutation, useQuery, useQueryClient } from 'react-query';
import { ShadowPokemon } from './shadowPokemon.interface';
import { ShadowPokemonService } from './shadowPokemon.service';
import { NotifierService } from '../../shared/notifier.service';
import { ShadowPokemonMessages } from './shadowPokemon.messages';
import { AxiosResponse } from 'axios';
import { deleteUndefinedProps, objectToQueryParam } from '@consus/js-utils';
import { useQueryParams } from '../../core/router.hooks';
import { ObjectUtils } from '@consus/js-utils';

const key = 'shadowPokemons';

export const useShadowPokemon = (id: string): [ShadowPokemon, boolean] => {
    const { data, isLoading } = useQuery([key, id], () => {
        if (!id) return Promise.resolve(null);
        return ShadowPokemonService.find(id);
    });
    return [data, isLoading];
};

export const useSaveShadowPokemon = (): [(values: any) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient();
    const mutation = useMutation(ShadowPokemonService.create, {
        onSuccess: async () => {
            queryClient.invalidateQueries({ queryKey: [key] });
        },
        onError: async (error: any) => {
            const invalidBodyAttributes = error?.response?.data?.invalidBodyAttributes;
            if (
                invalidBodyAttributes?.length >= 0 &&
                invalidBodyAttributes[0].reason === 'is already in use'
            ) {
                NotifierService.showError(ShadowPokemonMessages.NAME_ALREADY_IN_USE);
                return;
            }
            NotifierService.showError(ShadowPokemonMessages.SAVE_ERROR);
        },
    });
    return [mutation.mutateAsync, mutation.isLoading];
};

export const useRemoveShadowPokemon = (): [(id: string) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient();
    const mutation = useMutation(ShadowPokemonService.delete, {
        onSuccess: async (_, id) => {
            await queryClient.invalidateQueries({
                predicate: (query) => query.queryKey[0] === key && query.queryKey[1] !== id,
            });
        },
        onError: async () => {
            NotifierService.showError(ShadowPokemonMessages.REMOVE_ERROR);
        },
    });
    return [mutation.mutateAsync, mutation.isLoading];
};

export const useUpdateShadowPokemon = (): [(values: any) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient();
    const mutation = useMutation(ShadowPokemonService.update, {
        onSuccess: async () => {
            queryClient.invalidateQueries({ queryKey: [key] });
        },
        onError: async (error: any) => {
            const invalidBodyAttributes = error?.response?.data?.invalidBodyAttributes;
            if (
                invalidBodyAttributes?.length >= 0 &&
                invalidBodyAttributes[0].reason === 'is already in use'
            ) {
                NotifierService.showError(ShadowPokemonMessages.NAME_ALREADY_IN_USE);
                return;
            }
            NotifierService.showError(ShadowPokemonMessages.UPDATE_ERROR);
        },
    });
    return [mutation.mutateAsync, mutation.isLoading];
};

export const useShadowPokemons = () => {
    const { name } = useQueryParams();
    const filters: any = deleteUndefinedProps({
        name: name || undefined,
    });

    const params: any = deleteUndefinedProps({
        filters: !ObjectUtils.isEmpty(filters) ? objectToQueryParam(filters) : undefined,
        sort: 'number',
    });

    const { data, isLoading } = useQuery([key, { filters }], () =>
        ShadowPokemonService.all(params)
    );
    return [data || [], isLoading];
};
