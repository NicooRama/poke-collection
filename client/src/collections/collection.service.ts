import {apiAxiosInstance} from "../core/axios";
import {Collection} from "./collection.interface";
import {NotifierService} from "../shared/notifier.service";
import {CollectionMessages} from "./collection.messages";

const baseUrl = '/collections'
export const CollectionService = {
    delete: (id: string) => apiAxiosInstance.delete(`${baseUrl}/${id}`),
    update: (collection: Collection) => apiAxiosInstance.patch(`${baseUrl}/${collection._id}`, collection),
    create: (collection: Collection) => apiAxiosInstance.post(`${baseUrl}`, collection),
    find: async (id: string, params = {}) => {
    const response = await apiAxiosInstance.get(`${baseUrl}/${id}`, {params});
    return response.data;
    },
    updatePokemon: (collectionId: string, pokemonId: string | number, pokemon: any) => apiAxiosInstance.patch(`${baseUrl}/${collectionId}/pokemons/${pokemonId}`, pokemon),
    pokemons: async (id: string, params = {}) => {
        const response = await apiAxiosInstance.get(`${baseUrl}/${id}/pokemons`, {params});
        return response.data;
    },
    all: async (params: any = {}) => {
        try {
            const response = await apiAxiosInstance.get(`${baseUrl}`, {params});
            return response.data;
        } catch (e) {
            console.log(e);
            NotifierService.showError(CollectionMessages.LOAD_LIST_ERROR);
        }
        return [];
    },
    allPaginated: async (pageNumber: number, queryParams: any = {}): Promise<{items: Collection[], prevPage?: number, nextPage?: number}> => {
        const limit = 12;
        const offset = (pageNumber - 1) * limit;
        try {
            const response = await apiAxiosInstance.get(`${baseUrl}`, {params: {...queryParams, offset, limit}});
            const totalCount = Number(response.headers['x-total-count']);
            const hasNextPage = (pageNumber * limit) < totalCount;
            return {
                items: response.data,
                prevPage: pageNumber !== 1 ? pageNumber - 1 : undefined,
                nextPage: hasNextPage ? pageNumber + 1 : undefined,
            }
        } catch (e) {
            console.log(e);
            NotifierService.showError(CollectionMessages.LOAD_LIST_ERROR);
            throw e;
        }
    },
}
