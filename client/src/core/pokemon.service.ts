import {apiAxiosInstance} from "./axios";

export const getGenerations = async () => {
    const response = await apiAxiosInstance.get('/generations');
    return response.data;
}

export const isInitialized = async () => {
    const response = await apiAxiosInstance.get('/users/instantiate');
    return response.data;
}

export const initGeneration = async (generationNumber: number) => {
    return await apiAxiosInstance.post('/users/generations', {generation: generationNumber});
}
