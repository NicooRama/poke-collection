import {getAllPages} from '../core/getAllPages';
import {apiAxiosInstance} from "../core/axios";
import {Provider} from "./provider.interface";

export const ProviderService = {
    delete: (id: string) => apiAxiosInstance.delete(`/providers/${id}`),
    update: (provider: Provider) => apiAxiosInstance.patch(`/providers/${provider._id}`, provider),
    create: (provider: Provider) => apiAxiosInstance.post(`/providers`, provider),
    all: async (params: any = {}) => {
        return getAllPages(`/providers`, params);
    },
    find: async (id: string, params = {}) => {
        const response = await apiAxiosInstance.get(`/providers/${id}`, {params});
        return response.data;
    },
}
