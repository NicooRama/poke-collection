import { apiAxiosInstance } from "../../core/axios";
import { DynamaxPokemon } from "./dynamaxPokemon.interface";

const baseUrl = '/go/dynamax';

export const DynamaxPokemonService = {
    delete: (id: string) => apiAxiosInstance.delete(`${baseUrl}/${id}`),
    update: (dynamaxPokemon: DynamaxPokemon) => apiAxiosInstance.patch(`${baseUrl}/${dynamaxPokemon._id}`, dynamaxPokemon),
    create: (dynamaxPokemon: DynamaxPokemon) => apiAxiosInstance.post(`${baseUrl}`, dynamaxPokemon),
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
    ): Promise<{ items: DynamaxPokemon[]; prevPage?: number; nextPage?: number }> => {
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