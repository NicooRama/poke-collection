import {apiAxiosInstance} from "../core/axios";
import {Provider} from "./provider.interface";
import {NotifierService} from "../shared/notifier/notifier.service";
import {ProviderMessages} from "./provider.messages";

export const ProviderService = {
    delete: (id: string) => apiAxiosInstance.delete(`/providers/${id}`),
    update: (provider: Provider) => apiAxiosInstance.patch(`/providers/${provider._id}`, provider),
    create: (provider: Provider) => apiAxiosInstance.post(`/providers`, provider),
    all: async (params: any = {}) => {
        try {
            const response = await apiAxiosInstance.get(`/providers`, {params});
            return response.data;
        } catch (e) {
            console.log(e);
            NotifierService.showError(ProviderMessages.LOAD_LIST_ERROR);
        }
        return [];
    },
    find: async (id: string, params = {}) => {
        const response = await apiAxiosInstance.get(`/providers/${id}`, {params});
        return response.data;
    },
}
