import {AxiosResponse} from "axios";
import {useMutation, useQuery} from 'react-query';
import {useNavigate} from "react-router-dom";
import {getGenerations, initGeneration, isInitialized} from "../pokes/pokemon.service";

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

export const useInitGeneration = (): [(values: any) => Promise<AxiosResponse>, boolean] => {
    const navigate = useNavigate();

    const mutation = useMutation(initGeneration, {
        onSuccess: async () => {
            window.location.href = '/';
        },
        onError: async () => {
            navigate('/inicializar/error')
        }
    });

    return [mutation.mutateAsync, mutation.isLoading]
}
