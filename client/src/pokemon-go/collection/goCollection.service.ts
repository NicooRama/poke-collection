import {apiAxiosInstance} from '../../core/axios';
import {GoCatalog, GoCollectionState, GoSlotChange} from './goCollection.interface';

const baseUrl = '/go/collection';

export const GoCollectionService = {
    catalog: async (): Promise<GoCatalog> => (await apiAxiosInstance.get(`${baseUrl}/catalog`)).data,
    states: async (): Promise<GoCollectionState[]> => (await apiAxiosInstance.get(`${baseUrl}/states`)).data,
    updateSlot: async ({pokemonKey, slot, status}: { pokemonKey: string, slot: string, status: GoSlotChange }): Promise<GoCollectionState> =>
        (await apiAxiosInstance.patch(`${baseUrl}/states/${encodeURIComponent(pokemonKey)}`, {slot, status})).data,
    sync: () => apiAxiosInstance.post(`${baseUrl}/sync`),
};
