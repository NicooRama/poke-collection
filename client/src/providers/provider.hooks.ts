import {useMutation, useQuery, useQueryClient} from "react-query";
import {ProviderService} from "./provider.service";
import {ObjectUtils} from "@consus/js-utils";
import {Provider} from "./provider.interface";
import {AxiosResponse} from "axios";
import {useHistory} from "react-router-dom";
import {NotifierService} from "../shared/notifier/notifier.service";
import {ProviderMessages} from "./provider.messages";

const key = 'providers';

export const useProvider = (id: string): [Provider, boolean, boolean] => {
    const {data, isError, isLoading} = useQuery([key, id], () => {
        if (!id) return Promise.resolve(null)
        return ProviderService.find(id)
    });
    return [data, isLoading, isError]
}

export const useSaveProvider = (): [(values: any) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient();
    const history = useHistory();
    const mutation = useMutation(ProviderService.create, {
        onSuccess: async (res) => {
            const provider = res.data.data;
            queryClient.invalidateQueries({ queryKey: [key] });
            history.push(`/proveedores/${provider._id}`);
        },
        onError: async(error: any) => {
            const invalidBodyAttributes = error?.response?.data?.invalidBodyAttributes;
            if (invalidBodyAttributes?.length >= 0 && invalidBodyAttributes[0].reason === "is already in use") {
                NotifierService.showError(invalidBodyAttributes[0].name === 'name' && ProviderMessages.NAME_ALREADY_IN_USE);
                return;
            }
            NotifierService.showError(ProviderMessages.SAVE_ERROR);
        }
    })
    return [mutation.mutateAsync, mutation.isLoading];
}

export const useRemoveProvider = (): [(id: string) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient()
    const mutation = useMutation(ProviderService.delete, {
        onSuccess: async (res, id) => {
            await queryClient.invalidateQueries({
                predicate: query => query.queryKey[0] === key && query.queryKey[1]!== id,
            });
            NotifierService.showSuccess(res.data.message);
        },
        onError: async () => {
            NotifierService.showError(ProviderMessages.REMOVE_ERROR);
        }
    });
    return [mutation.mutateAsync, mutation.isLoading]
}

export const useUpdateProvider = (redirect = true): [(values: any) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient();
    const history = useHistory();
    const mutation = useMutation(ProviderService.update, {
        onSuccess: async (res) => {
            const provider = res.data.data;
            queryClient.invalidateQueries({ queryKey: [key] });
            if(redirect) {
                history.push(`/proveedores/${provider._id}`);
            } else {
                NotifierService.showSuccess(res.data.message);
            }
        },
        onError: async(error: any) => {
            const invalidBodyAttributes = error?.response?.data?.invalidBodyAttributes;
            if (invalidBodyAttributes?.length >= 0 && invalidBodyAttributes[0].reason === "is already in use") {
                NotifierService.showError(invalidBodyAttributes[0].name === 'name' && ProviderMessages.NAME_ALREADY_IN_USE);
                return;
            }
            NotifierService.showError(ProviderMessages.UPDATE_ERROR);
        }
    })
    return [mutation.mutateAsync, mutation.isLoading];
}

export const useProviders = () => {
    const {data, isFetching} = useQuery([key], ProviderService.all);
    return [data || [], isFetching]
}

export const useSelectedProvider = (id: string) => {
    const {data, isError, isFetching } = useQuery([key, id], () => {
        if (!id) return Promise.resolve(null)
        return ProviderService.find(id)
    });
    return [data, isFetching, isError]
}
