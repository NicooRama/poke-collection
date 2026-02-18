import {apiAxiosInstance} from "../core/axios";
import {UserFilter} from "./userFilter.interface";

const baseUrl = '/go/user/filters'

export const UserFilterService = {
    all: async (): Promise<UserFilter[]> => {
        const response = await apiAxiosInstance.get(baseUrl);
        return response.data;
    },
    create: async (filter: string): Promise<UserFilter> => {
        const response = await apiAxiosInstance.post(baseUrl, { filter });
        return response.data.data;
    },
    remove: async (id: string): Promise<void> => {
        await apiAxiosInstance.delete(`${baseUrl}/${id}`);
    },
}
