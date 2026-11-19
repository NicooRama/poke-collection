import {getAllPages} from '../core/getAllPages';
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
    /** El listado entero en el orden nuevo, de la primera a la última. */
    reorder: (ids: string[]) => apiAxiosInstance.patch(`${baseUrl}/order`, {ids}),
    updatePokemon: (collectionId: string, pokemonId: string | number, pokemon: any) => apiAxiosInstance.patch(`${baseUrl}/${collectionId}/pokemons/${pokemonId}`, pokemon),
    /**
     * Todo lo cargado en la colección: el mapa de estados del detalle sale de acá.
     * Una colección pasa de los 1000 documentos que el server devuelve por pedido,
     * y lo que quedaba afuera eran las variantes (regionales, hembras, formas),
     * que se cargan después. Se ordena por `_id` para que las páginas no se pisen.
     */
    pokemons: (id: string, params = {}) =>
        getAllPages(`${baseUrl}/${id}/pokemons`, {sort: '_id', ...params}),
    all: async (params: any = {}) => {
        try {
            return getAllPages(`${baseUrl}`, params);
        } catch (e) {
            console.log(e);
            NotifierService.showError(CollectionMessages.LOAD_LIST_ERROR);
        }
        return [];
    },
    exportCollection: async (id: string, collectionName: string, format: 'json' | 'csv' | 'xlsx' | 'gsheet'): Promise<void> => {
        const mimeTypes = {
            json: 'application/json',
            csv: 'text/csv',
            xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            gsheet: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        };
        const fileExtensions = {
            json: 'json',
            csv: 'csv',
            xlsx: 'xlsx',
            gsheet: 'xlsx',
        };
        const response = await apiAxiosInstance.get(`${baseUrl}/${id}/export`, {
            params: { format },
            responseType: 'blob',
        });
        const url = URL.createObjectURL(new Blob([response.data], { type: mimeTypes[format] }));
        const link = document.createElement('a');
        link.href = url;
        link.download = `${collectionName}.${fileExtensions[format]}`;
        link.click();
        URL.revokeObjectURL(url);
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
