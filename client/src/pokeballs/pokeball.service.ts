import { apiAxiosInstance } from '../core/axios';
import { Pokeball } from './pokeball.interface';

export const PokeballService = {
    delete: (id: string) => apiAxiosInstance.delete(`/pokeballs/${id}`),
    update: (pokeball: Pokeball) => apiAxiosInstance.patch(`/pokeballs/${pokeball._id}`, pokeball),
    create: (pokeball: Pokeball) => apiAxiosInstance.post(`/pokeballs`, pokeball),
    all: async (params: any = {}) => {
        const response = await apiAxiosInstance.get(`/pokeballs`, { params });
        return response.data;
    },
    find: async (id: string, params = {}) => {
        const response = await apiAxiosInstance.get(`/pokeballs/${id}`, { params });
        return response.data;
    },
};
