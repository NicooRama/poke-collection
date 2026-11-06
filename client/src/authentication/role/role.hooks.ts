import {useQuery, useQueryClient} from "react-query";
import {RoleService} from "./role.service";
import {Role} from "./role.interface";
import {useLoggedIn, useUserData} from "../authentication.hooks";
import {useCallback} from "react";

const key = 'roles';

export const useRoles = (): [Role | undefined, boolean] => {
    const isLoggedIn = useLoggedIn();
    const userId = useUserData()?._id;
    /* El usuario va en la key: el sidebar monta antes de que Auth0 confirme la
       sesión, y con `staleTime: Infinity` el "sin rol" del arranque quedaba para siempre. */
    const {data, isLoading} = useQuery(['user', key, userId], () => {
        if(!isLoggedIn) return Promise.resolve(undefined);
        return RoleService.find();
    });
    return [data, isLoading]
}

export const useFetchRoles = () => {
    const queryClient = useQueryClient();
    const userId = useUserData()?._id;
    const fetchRoles = useCallback(async () => {
        RoleService.find().then((role) => {
            queryClient.setQueryData(['user', key, userId], role);
        })
    }, [queryClient, userId]);

    return fetchRoles;
}

export const useIsAdmin = (): [boolean, boolean] => {
    const [data, isLoading] = useRoles();
    return [data?.role === 'admin', isLoading]
}
