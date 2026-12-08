import {useMemo} from 'react';
import {useMutation, useQuery, useQueryClient} from 'react-query';
import {useLoggedIn} from '../../authentication/authentication.hooks';
import {NotifierService} from '../../shared/notifier.service';
import {GoCollectionService} from './goCollection.service';
import {GoCatalog, GoCollectionState, GoSlotChange, GoStatesMap} from './goCollection.interface';

const catalogKey = 'goCatalog';
const statesKey = 'goCollectionStates';

/** El catálogo cambia una vez por semana: no hace falta volver a pedirlo al enfocar. */
export const useGoCatalog = (): [GoCatalog | undefined, boolean] => {
    const {data, isLoading} = useQuery(catalogKey, GoCollectionService.catalog, {
        staleTime: 10 * 60 * 1000,
        refetchOnWindowFocus: false,
    });
    return [data, isLoading];
};

export const useGoStates = (): [GoStatesMap, boolean] => {
    const isLoggedIn = useLoggedIn();
    const {data, isLoading} = useQuery(statesKey, GoCollectionService.states, {refetchOnWindowFocus: false, enabled: !!isLoggedIn});
    const map = useMemo(() => {
        const result: GoStatesMap = {};
        (data || []).forEach(state => result[state.pokemonKey] = state.slots || {});
        return result;
    }, [data]);
    return [map, isLoading];
};

const applyChange = (states: GoCollectionState[] = [], pokemonKey: string, slot: string, status: GoSlotChange) => {
    const current = states.find(state => state.pokemonKey === pokemonKey);
    const slots = {...(current?.slots || {})};
    if (status === 'pending') delete slots[slot];
    else slots[slot] = status;
    return current
        ? states.map(state => state.pokemonKey === pokemonKey ? {...state, slots} : state)
        : [...states, {pokemonKey, slots}];
};

/**
 * Marca una casilla al instante y la manda al server. Si falla, vuelve atrás.
 * No invalida la query: con ~1400 pokémon, re-pedir todo en cada toque
 * pisaría los toques que siguen en vuelo.
 */
export const useUpdateGoSlot = () => {
    const queryClient = useQueryClient();
    const mutation = useMutation(GoCollectionService.updateSlot, {
        onMutate: async ({pokemonKey, slot, status}) => {
            await queryClient.cancelQueries(statesKey);
            const previous = queryClient.getQueryData<GoCollectionState[]>(statesKey);
            queryClient.setQueryData<GoCollectionState[]>(statesKey, old => applyChange(old, pokemonKey, slot, status));
            return {previous};
        },
        onError: (_error, _variables, context: any) => {
            if (context?.previous) queryClient.setQueryData(statesKey, context.previous);
            NotifierService.showError('No se pudo guardar el cambio');
        },
    });
    return mutation.mutate;
};

export const useSyncGoCatalog = (): [() => Promise<unknown>, boolean] => {
    const queryClient = useQueryClient();
    const mutation = useMutation(GoCollectionService.sync, {
        onSuccess: () => {
            NotifierService.showSuccess('Sincronización iniciada: tarda unos minutos');
            setTimeout(() => queryClient.invalidateQueries(catalogKey), 5000);
        },
        onError: () => NotifierService.showError('No se pudo iniciar la sincronización'),
    });
    return [mutation.mutateAsync, mutation.isLoading];
};
