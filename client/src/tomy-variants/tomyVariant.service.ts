import {apiAxiosInstance} from "../core/axios";
import {TomyVariant} from "./tomyVariant.interface";
import {NotifierService} from "../shared/notifier.service";
import {TomyVariantMessages} from "./tomyVariant.messages";

const baseUrl = '/tomy-variants';

export const tomyVariantsPerPage = 24;

export const TomyVariantService = {
    create: (variant: TomyVariant) => apiAxiosInstance.post(`${baseUrl}`, variant),
    update: (variant: TomyVariant) => apiAxiosInstance.patch(`${baseUrl}/${variant._id}`, variant),
    delete: (id: string) => apiAxiosInstance.delete(`${baseUrl}/${id}`),
    find: async (id: string, params = {}): Promise<TomyVariant> => {
        const response = await apiAxiosInstance.get(`${baseUrl}/${id}`, {params});
        return response.data;
    },
    allPaginated: async (
        pageNumber: number,
        queryParams: any = {},
    ): Promise<{ items: TomyVariant[]; prevPage?: number; nextPage?: number }> => {
        const limit = tomyVariantsPerPage;
        const normalizedPageNumber = pageNumber || 1;
        const offset = (normalizedPageNumber - 1) * limit;
        try {
            const response = await apiAxiosInstance.get(`${baseUrl}`, {
                params: {...queryParams, offset, limit},
            });
            const totalCount = Number(response.headers['x-total-count']);
            const hasNextPage = normalizedPageNumber * limit < totalCount;
            return {
                items: response.data || [],
                prevPage: normalizedPageNumber !== 1 ? normalizedPageNumber - 1 : undefined,
                nextPage: hasNextPage ? normalizedPageNumber + 1 : undefined,
            };
        } catch (e) {
            NotifierService.showError(TomyVariantMessages.LOAD_ERROR);
            throw e;
        }
    },
};
