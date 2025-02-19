import {useQuery, useQueryClient} from "react-query";
import {RoleService} from "./role.service";
import {Role} from "./role.interface";
import {useLoggedIn} from "../authentication.hooks";
import {useCallback} from "react";

const key = 'roles';

export const useRoles = (): [Role | undefined, boolean] => {
    const isLoggedIn = useLoggedIn();
    const {data, isLoading} = useQuery(['user', key], () => {
        if(!isLoggedIn) return Promise.resolve(undefined);
        return RoleService.find();
    });
    return [data, isLoading]
}

export const useFetchRoles = () => {
    const queryClient = useQueryClient();
    const fetchRoles = useCallback(async () => {
        RoleService.find().then((role) => {
            queryClient.setQueryData(['user', key], role);
        })
    }, [queryClient]);

    return fetchRoles;
}

export const useIsAdmin = (): [boolean, boolean] => {
    const [data, isLoading] = useRoles();
    return [data?.role === 'admin', isLoading]
}
