import {apiAxiosInstance} from '../../core/axios';
import {GoBackground, GoBackgroundInput, GoCatalog, GoCollectionState, GoSlotChange} from './goCollection.interface';

const baseUrl = '/go/collection';

export const GoCollectionService = {
    catalog: async (): Promise<GoCatalog> => (await apiAxiosInstance.get(`${baseUrl}/catalog`)).data,
    states: async (): Promise<GoCollectionState[]> => (await apiAxiosInstance.get(`${baseUrl}/states`)).data,
    updateSlot: async ({pokemonKey, slot, status}: { pokemonKey: string, slot: string, status: GoSlotChange }): Promise<GoCollectionState> =>
        (await apiAxiosInstance.patch(`${baseUrl}/states/${encodeURIComponent(pokemonKey)}`, {slot, status})).data,
    sync: () => apiAxiosInstance.post(`${baseUrl}/sync`),
    manualBackgrounds: async (): Promise<GoBackground[]> => (await apiAxiosInstance.get(`${baseUrl}/backgrounds/manual`)).data,
    createBackground: async (input: GoBackgroundInput): Promise<GoBackground> =>
        (await apiAxiosInstance.post(`${baseUrl}/backgrounds/manual`, input)).data,
    updateBackground: async ({key, input}: { key: string, input: GoBackgroundInput }): Promise<GoBackground> =>
        (await apiAxiosInstance.put(`${baseUrl}/backgrounds/manual/${encodeURIComponent(key)}`, input)).data,
    removeBackground: (key: string) => apiAxiosInstance.delete(`${baseUrl}/backgrounds/manual/${encodeURIComponent(key)}`),
};
