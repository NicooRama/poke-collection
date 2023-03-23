import {toast} from 'react-toastify';
import {apiAxiosInstance} from "./axios";
import {Group, Pokemon} from "../home/pokemon.interface";
import {Provider} from '../providers/provider.interface';

export const getGroups = async () => {
    try {
        const response = await apiAxiosInstance.get('/groups?offset=0&limit=1000');
        return response.data;
    } catch (e) {
        toast.error('No se pudo cargar la lista de pokemones')
    }
    return [];
}

export const updateGroup = async (group: Group) => {
    try {
        const response = await apiAxiosInstance.patch(`/groups/${group._id as string}`, group);
        toast.success('¡Grupo modificado exitosamente!')
        return response.data.data
    } catch (e) {
        toast.error('No se pudo modificar el grupo')
    }
}

export const getProviders = async () => {
    try {
        const response = await apiAxiosInstance.get('/providers');
        return response.data;
    } catch (e) {
        toast.error('No se pudo cargar la lista de proveedores')
    }
    return [];
}

export const saveProvider = async (provider: Provider) => {
    try {
        const response = await apiAxiosInstance.post(`/providers`, provider);
        toast.success('¡Proveedor guardado exitosamente!')
        return response.data.data
    } catch (e) {
        toast.error('No se pudo guardar el proveedor')
    }
}

export const updateProvider = async (provider: Provider) => {
    try {
        const response = await apiAxiosInstance.patch(`/providers/${provider._id as string}`, provider);
        toast.success('¡Proveedor modificado exitosamente!')
        return response.data.data
    } catch (e) {
        toast.error('No se pudo modificar el proveedor')
    }
}

export const removeProvider = async (provider: Provider) => {
    try {
        await apiAxiosInstance.delete(`/providers/${provider._id as string}`);
        toast.success('¡Proveedor eliminado exitosamente!')
        return true;
    } catch (e) {
        toast.error('No se pudo eliminar el proveedor')
    }
}

export const updatePokemon = async (groupId: string, pokemon: Pokemon) => {
    try {
        const response = await apiAxiosInstance.patch(`/groups/${groupId}/${pokemon.name}`, pokemon);
        toast.success('¡Pokemon actualizado exitosamente!')
        return response.data.data
    } catch (e) {
        toast.error('No se pudo actualizar el pokemon')
    }
}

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
