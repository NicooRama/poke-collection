import {useMutation, useQuery, useQueryClient} from "react-query";
import {ApiKey, CreatedApiKey} from "./apiKey.interface";
import {ApiKeyService} from "./apiKey.service";
import {NotifierService} from "../shared/notifier.service";
import {ApiKeyMessages} from "./apiKey.messages";

const key = 'apiKeys';

export const useApiKeys = (): [ApiKey[], boolean] => {
    const {data, isLoading} = useQuery([key], () => ApiKeyService.all());
    return [data || [], isLoading];
};

export const useCreateApiKey = (): [(name: string) => Promise<CreatedApiKey>, boolean] => {
    const queryClient = useQueryClient();
    const mutation = useMutation(ApiKeyService.create, {
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: [key]});
            NotifierService.showSuccess(ApiKeyMessages.SAVE_SUCCESS);
        },
        onError: async () => {
            NotifierService.showError(ApiKeyMessages.SAVE_ERROR);
        },
    });
    return [mutation.mutateAsync, mutation.isLoading];
};

export const useRevokeApiKey = (): [(id: string) => Promise<unknown>, boolean] => {
    const queryClient = useQueryClient();
    const mutation = useMutation(ApiKeyService.revoke, {
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: [key]});
            NotifierService.showSuccess(ApiKeyMessages.REVOKE_SUCCESS);
        },
        onError: async () => {
            NotifierService.showError(ApiKeyMessages.REVOKE_ERROR);
        },
    });
    return [mutation.mutateAsync, mutation.isLoading];
};
