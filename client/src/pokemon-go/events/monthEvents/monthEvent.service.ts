import { MonthEvent } from "./monthEvent.interface";
import {apiAxiosInstance} from "../../../core/axios";

const baseUrl = '/go/month-events'
export const MonthEventService = {
    delete: (id: string) => apiAxiosInstance.delete(`${baseUrl}/${id}`),
    update: (monthEvent: MonthEvent) => apiAxiosInstance.patch(`${baseUrl}/${ monthEvent._id}`, monthEvent),
    create: (monthEvent: MonthEvent) => apiAxiosInstance.post(`${baseUrl}`, monthEvent),
    find: async (id: string, params = {}) => {
    const response = await apiAxiosInstance.get(`${baseUrl}/${id}`, {params});
    return response.data;
},
    all: async (params: any = {}) => {
        const response = await apiAxiosInstance.get(`${baseUrl}`, { params });
        return response.data || [];
    },
    current: async () => {
        const response = await apiAxiosInstance.get(`${baseUrl}/current`);
        return response.data;
    },
    next: async () => {
        const response = await apiAxiosInstance.get(`${baseUrl}/next`);
        return response.data;
    },
    allPaginated: async (pageNumber: number, queryParams: any = {}): Promise<{items: MonthEvent[], prevPage?: number, nextPage?: number}> => {
        const limit = 12;
        const offset = (pageNumber - 1) * limit;
        const response = await apiAxiosInstance.get(`${baseUrl}`, {params: {...queryParams, offset, limit}});
        const totalCount = Number(response.headers['x-total-count']);
        const hasNextPage = (pageNumber * limit) < totalCount;
        return {
            items: response.data,
            prevPage: pageNumber !== 1 ? pageNumber - 1 : undefined,
            nextPage: hasNextPage ? pageNumber + 1 : undefined,
        }
},
}
