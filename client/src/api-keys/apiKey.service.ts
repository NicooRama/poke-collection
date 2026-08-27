import {apiAxiosInstance} from "../core/axios";
import {ApiKey, CreatedApiKey} from "./apiKey.interface";
import {NotifierService} from "../shared/notifier.service";
import {ApiKeyMessages} from "./apiKey.messages";

const baseUrl = '/api-keys';

export const ApiKeyService = {
    all: async (): Promise<ApiKey[]> => {
        try {
            const response = await apiAxiosInstance.get(`${baseUrl}`);
            return response.data || [];
        } catch (e) {
            NotifierService.showError(ApiKeyMessages.LOAD_ERROR);
            throw e;
        }
    },
    create: async (name: string): Promise<CreatedApiKey> => {
        const response = await apiAxiosInstance.post(`${baseUrl}`, {name});
        return response.data.data;
    },
    revoke: (id: string) => apiAxiosInstance.delete(`${baseUrl}/${id}`),
};
