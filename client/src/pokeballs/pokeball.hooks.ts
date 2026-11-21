import { useMutation, useQuery, useQueryClient } from 'react-query';
import { AxiosResponse } from 'axios';
import { useNavigate } from 'react-router-dom';
import { PokeballService } from './pokeball.service';
import { Pokeball } from './pokeball.interface';
import { PokeballMessages } from './pokeball.messages';
import { NotifierService } from '../shared/notifier.service';
import { useMemo } from 'react';

const key = 'pokeballs';

export const usePokeball = (id: string): [Pokeball, boolean, boolean] => {
    const { data, isError, isLoading } = useQuery([key, id], () => {
        if (!id) return Promise.resolve(null);
        return PokeballService.find(id);
    });
    return [data, isLoading, isError];
};

export const useSavePokeball = (): [(values: any) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const mutation = useMutation(PokeballService.create, {
        onSuccess: async (res) => {
            const pokeball = res.data.data;
            queryClient.invalidateQueries({ queryKey: [key] });
            navigate(`/pokeballs/${pokeball._id}`);
        },
        onError: async () => {
            NotifierService.showError(PokeballMessages.SAVE_ERROR);
        },
    });
    return [mutation.mutateAsync, mutation.isLoading];
};

export const useRemovePokeball = (): [(id: string) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient();
    const mutation = useMutation(PokeballService.delete, {
        onSuccess: async (res, id) => {
            await queryClient.invalidateQueries({
                predicate: (query) => query.queryKey[0] === key && query.queryKey[1] !== id,
            });
            NotifierService.showSuccess(res.data.message);
        },
        onError: async () => {
            NotifierService.showError(PokeballMessages.REMOVE_ERROR);
        },
    });
    return [mutation.mutateAsync, mutation.isLoading];
};

export const useUpdatePokeball = (redirect = true): [(values: any) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const mutation = useMutation(PokeballService.update, {
        onSuccess: async (res) => {
            const pokeball = res.data.data;
            queryClient.invalidateQueries({ queryKey: [key] });
            if (redirect) {
                navigate(`/pokeballs/${pokeball._id}`);
            } else {
                NotifierService.showSuccess(res.data.message);
            }
        },
        onError: async () => {
            NotifierService.showError(PokeballMessages.UPDATE_ERROR);
        },
    });
    return [mutation.mutateAsync, mutation.isLoading];
};

export const usePokeballs = (): [Pokeball[], boolean] => {
    const { data, isFetching } = useQuery([key], () => PokeballService.all());
    return [data || [], isFetching];
};

export const usePokeballsMap = (): [Map<string, Pokeball>, boolean] => {
    const [pokeballs, isFetching] = usePokeballs();
    const map = useMemo(() => {
        const map = new Map<string, Pokeball>();
        pokeballs.forEach((pokeball) => {
            map.set(pokeball.key, pokeball);
        });
        return map;
    }, [pokeballs]);
    return [map, isFetching];
};

export const useSelectedPokeball = (id: string): [Pokeball, boolean, boolean] => {
    const { data, isError, isFetching } = useQuery([key, id], () => {
        if (!id) return Promise.resolve(null);
        return PokeballService.find(id);
    });
    return [data, isFetching, isError];
};
