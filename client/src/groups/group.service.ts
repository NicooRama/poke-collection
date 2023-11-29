import {apiAxiosInstance} from "../core/axios";
import {Group, PokemonFigure} from "./group.interface";
import {GroupMessages} from "./group.messages";
import {deleteUndefinedOrNullProps} from "../lib/@consus/js-utils/ObjectUtils";
import {NotifierService} from "../shared/notifier.service";

export const groupsPerPage = 40;

export const calculatePosition = (group: any) => {
    group.pokemons.forEach((pokemon: any, i: number) => {
        if (i === 0 && group.pokemons.length === 1) {
            pokemon.position = 'unique';
            return;
        }
        if (i === 0) {
            pokemon.position = 'first';
            return;
        }
        if (i === group.pokemons.length - 1) {
            pokemon.position = 'last';
            return;
        }
        pokemon.position = 'middle';
    })
}

export const GroupService = {
    update: (group: Group) => {
        group.pokemons = group.pokemons.map(deleteUndefinedOrNullProps) as any[];
        return apiAxiosInstance.patch(`/groups/${group._id}`, group)
    },
    all: async (params: any = {}) => {
        try {
            const response = await apiAxiosInstance.get(`/groups`, {params});
            const groups = response.data;
            groups.forEach(calculatePosition);
            return groups;
        } catch (e) {
            console.log(e);
            NotifierService.showError(GroupMessages.LOAD_LIST_ERROR);
        }
        return [];
    },
    allPaginated: async (pageNumber: number, queryParams: any = {}): Promise<{
        items: Group[],
        totalPages: number,
        pageNumber: number,
        prevPage?: number,
        nextPage?: number
    }> => {
        const limit = groupsPerPage;
        const normalizedPageNumber = (pageNumber === null || pageNumber === undefined) ? 1 : pageNumber;
        const offset = (normalizedPageNumber - 1) * limit;
        try {
            const response = await apiAxiosInstance.get(`/groups`, {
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
            NotifierService.showError(GroupMessages.LOAD_LIST_ERROR);
            throw e;
        }
    },
    find: async (id: string, params = {}) => {
        const response = await apiAxiosInstance.get(`/groups/${id}`, {params});
        return response.data;
    },
    updatePokemon: async (groupId: string, pokemon: PokemonFigure) => {
        try {
            const response = await apiAxiosInstance.patch(`/groups/${groupId}/${pokemon.name}`, deleteUndefinedOrNullProps(pokemon));
            return response.data
        } catch (e) {
            NotifierService.showError('No se pudo actualizar el pokemon')
        }
    },
    summary: async () => {
        const response = await apiAxiosInstance.get(`/groups/summary`);
        return response.data;
    }
}
