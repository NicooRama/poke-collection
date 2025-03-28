import {UserMonthEvent} from "./userMonthEvent.interface";
import {apiAxiosInstance} from "../../../core/axios";

const baseUrl = '/go/user/month-events'

export const userMonthEventService = {
    getAll: async () => {
        const response = await apiAxiosInstance.get<UserMonthEvent[]>(`${baseUrl}`);
        return response.data;
    },

    getById: async (id: string) => {
        const response = await apiAxiosInstance.get<UserMonthEvent>(`${baseUrl}/${id}`);
        return response.data;
    },

    create: async (data: Omit<UserMonthEvent, '_id'>) => {
        const response = await apiAxiosInstance.post<UserMonthEvent>(`${baseUrl}`, data);
        return response.data;
    },

    update: async (id: string, data: Partial<UserMonthEvent>) => {
        const response = await apiAxiosInstance.put<UserMonthEvent>(`${baseUrl}/${id}`, data);
        return response.data;
    },

    delete: async (id: string) => {
        const response = await apiAxiosInstance.delete<UserMonthEvent>(`${baseUrl}/${id}`);
        return response.data;
    }
}; 