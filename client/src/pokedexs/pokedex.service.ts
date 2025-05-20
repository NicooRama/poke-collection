import { apiAxiosInstance } from "../core/axios";

const baseUrl = '/pokedexes'

export const PokedexService = {
    find: async (id: string, params = {}) => {
        const response = await apiAxiosInstance.get(`${baseUrl}/${id}`, { params });
        return response.data;
    },
    all: async (params: any = {}) => {
        const response = await apiAxiosInstance.get(`${baseUrl}`, { params });
        return response.data || [];
    },
}
