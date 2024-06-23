import {apiAxiosInstance} from "../../core/axios";
import {NotifierService} from "../../shared/notifier.service";
import {PvpInfoMessages} from "./pvpInfo.messages";
import {PokemonWithPvpInfo} from "./pvpInfo.interface";
import {calculatePosition} from "../../groups/group.service";

const baseUrl = '/go/battle'

export const PvpInfoService = {
    getGroupByEvolutionChain: async (pageNumber: number, queryParams: any = {}) => {
        const limit = 100;
        const normalizedPageNumber = (pageNumber === null || pageNumber === undefined) ? 1 : pageNumber;
        const offset = (pageNumber - 1) * limit;
        try {
            const response = await apiAxiosInstance.get(`${baseUrl}/evolution-chains`, {params: {...queryParams, offset, limit}});

            const totalCount = Number(response.headers['x-total-count']);
            const totalPages = Math.ceil(totalCount / limit);
            const hasNextPage = (pageNumber * limit) < totalCount;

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
            NotifierService.showError(PvpInfoMessages.LOAD_LIST_ERROR);
            throw e;
        }
    },
}
