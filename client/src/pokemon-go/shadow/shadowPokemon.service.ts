import { apiAxiosInstance } from "../../core/axios";
import { ShadowPokemon } from "./shadowPokemon.interface";

const baseUrl = '/go/shadow';

export const ShadowPokemonService = {
    delete: (id: string) => apiAxiosInstance.delete(`${baseUrl}/${id}`),
    update: (shadowPokemon: ShadowPokemon) => apiAxiosInstance.patch(`${baseUrl}/${shadowPokemon._id}`, shadowPokemon),
    create: (shadowPokemon: ShadowPokemon) => apiAxiosInstance.post(`${baseUrl}`, shadowPokemon),
    find: async (id: string, params = {}) => {
        const response = await apiAxiosInstance.get(`${baseUrl}/${id}`, { params });
        return response.data;
    },
    all: async (params: any = {}) => {
        const response = await apiAxiosInstance.get(`${baseUrl}`, { params });
        return response.data || [];
    },
    allPaginated: async (
        pageNumber: number,
        queryParams: any = {}
    ): Promise<{ items: ShadowPokemon[]; prevPage?: number; nextPage?: number }> => {
        const limit = 12;
        const offset = (pageNumber - 1) * limit;
        const response = await apiAxiosInstance.get(`${baseUrl}`, {
            params: { ...queryParams, offset, limit },
        });
        const totalCount = Number(response.headers['x-total-count']);
        const hasNextPage = pageNumber * limit < totalCount;
        return {
            items: response.data,
            prevPage: pageNumber !== 1 ? pageNumber - 1 : undefined,
            nextPage: hasNextPage ? pageNumber + 1 : undefined,
        };
    },
};
