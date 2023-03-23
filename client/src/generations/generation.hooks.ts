import { AxiosResponse } from "axios";
import {useMutation, useQuery, useQueryClient} from "react-query";
import { useHistory } from "react-router-dom";
import {getGenerations, initGeneration, isInitialized} from "../core/pokemon.service";

const key = 'generations';
const initializedKey = 'initialized';

export const useGenerations = () => {
    const {data, isLoading} = useQuery([key], getGenerations);
    return [data || [], isLoading];
}

export const useIsInitialized = () => {
    const {data, isLoading} = useQuery([initializedKey], isInitialized);
    return [data, isLoading];
}

export const useInitGeneration = (): [(values: any) => Promise<AxiosResponse>, boolean]  => {
    const history = useHistory();
    const queryClient = useQueryClient();

    const mutation = useMutation(initGeneration, {
        onSuccess: async () => {
            queryClient.setQueryData([initializedKey], () => true);
            setTimeout(() => {
                history.push('/');
            }, 100);
        },
        onError: async () => {
            history.push('/inicializar/error')
        }
    });

    return [mutation.mutateAsync, mutation.isLoading]
}
