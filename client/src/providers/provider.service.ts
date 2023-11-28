import {apiAxiosInstance} from "../core/axios";
import {Provider} from "./provider.interface";
import {ProviderMessages} from "./provider.messages";

export const ProviderService = {
    delete: (id: string) => apiAxiosInstance.delete(`/providers/${id}`),
    update: (provider: Provider) => apiAxiosInstance.patch(`/providers/${provider._id}`, provider),
    create: (provider: Provider) => apiAxiosInstance.post(`/providers`, provider),
    all: async (params: any = {}) => {
        const response = await apiAxiosInstance.get(`/providers`, {params});
        return response.data;
    },
    find: async (id: string, params = {}) => {
        const response = await apiAxiosInstance.get(`/providers/${id}`, {params});
        return response.data;
    },
}
