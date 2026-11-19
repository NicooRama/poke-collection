import {getAllPages} from '../core/getAllPages';
import {apiAxiosInstance} from "../core/axios";
import {NotifierService} from "../shared/notifier.service";
import {calculatePosition, groupsPerPage} from "../groups/group.service";
import {PokemonMessages} from "./pokemon.messages";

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

export const getGroupByEvolutionChainIds = async (collectionId: string, generation?: number, params: any = {}) => {
    const response = await apiAxiosInstance.get(`/pokes/evolution-chains/${generation}/${collectionId}/ids`, {params});
    return response.data;
};

/**
 * El catálogo pasa los 1000 pokémon que el server devuelve por pedido: sin
 * paginar, los últimos (formas gmax, regionales, etc.) no aparecían en los buscadores.
 */
export const getPokemons = (queryParams: any = {}) => getAllPages('/pokes', queryParams);

export const getByPokedex = async (collectionId: string, generation: number, pageNumber: number, queryParams: any = {}) => {
    const limit = groupsPerPage;
    const normalizedPageNumber = (pageNumber === null || pageNumber === undefined) ? 1 : pageNumber;
    const offset = (normalizedPageNumber - 1) * limit;
    try {
        const response = await apiAxiosInstance.get(`/pokes/${generation}/${collectionId}`, {
            params: {
                ...queryParams,
                offset,
                limit
            }
        });
        const totalCount = Number(response.headers['x-total-count']);
        const totalPages = Math.ceil(totalCount / limit);
        const hasNextPage = (normalizedPageNumber * limit) < totalCount;

        const groups = response.data;
        groups.forEach(calculatePosition);

        return {
            items: groups,
            pageNumber: normalizedPageNumber - 1,
            totalPages,
            prevPage: normalizedPageNumber !== 1 ? normalizedPageNumber - 1 : undefined,
            nextPage: hasNextPage ? normalizedPageNumber + 1 : undefined,
        }
    } catch (e) {
        console.log(e);
        NotifierService.showError(PokemonMessages.LOAD_LIST_ERROR);
        throw e;
    }
}

export const getGroupByEvolutionChain = async (collectionId: string, generation: number, pageNumber: number, queryParams: any = {}) => {
    const limit = groupsPerPage;
    const normalizedPageNumber = (pageNumber === null || pageNumber === undefined) ? 1 : pageNumber;
    const offset = (normalizedPageNumber - 1) * limit;
    try {
        const response = await apiAxiosInstance.get(`/pokes/evolution-chains/${generation}/${collectionId}`, {
            params: {
                ...queryParams,
                offset,
                limit
            }
        });
        const totalCount = Number(response.headers['x-total-count']);
        const totalPages = Math.ceil(totalCount / limit);
        const hasNextPage = (normalizedPageNumber * limit) < totalCount;

        const groups = response.data;
        groups.forEach(calculatePosition);

        return {
            items: groups,
            pageNumber: normalizedPageNumber - 1,
            totalPages,
            prevPage: normalizedPageNumber !== 1 ? normalizedPageNumber - 1 : undefined,
            nextPage: hasNextPage ? normalizedPageNumber + 1 : undefined,
        }
    } catch (e) {
        console.log(e);
        NotifierService.showError(PokemonMessages.LOAD_LIST_ERROR);
        throw e;
    }
}

export const getRegions = async () => {
    const response = await apiAxiosInstance.get('/pokes/regions');
    return response.data;
}
