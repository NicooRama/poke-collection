import { apiAxiosInstance } from "../core/axios";
import { PokemonForm } from "./pokemonForm.interface";

const baseUrl = '/pokemon-forms';

export const PokemonFormService = {
    delete: (id: string) => apiAxiosInstance.delete(`${baseUrl}/${id}`),
    update: (pokemonForm: PokemonForm) => apiAxiosInstance.patch(`${baseUrl}/${pokemonForm._id}`, pokemonForm),
    create: (pokemonForm: PokemonForm) => apiAxiosInstance.post(`${baseUrl}`, pokemonForm),
    sync: () => apiAxiosInstance.post(`${baseUrl}/sync`),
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
    ): Promise<{ items: PokemonForm[]; prevPage?: number; nextPage?: number }> => {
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
