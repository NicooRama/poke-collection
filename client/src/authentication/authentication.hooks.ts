import {useMemo} from "react";
import {useAuth0} from "@auth0/auth0-react";

export interface SessionUser {
    /** El `sub` de Auth0: es el `userId` de lo que guarda el server. */
    _id: string;
    /** El mail (lo usa el formulario de contacto). */
    username: string;
    /** Para mostrar en el sidebar. */
    name: string;
}

export const useUserData = (): SessionUser | undefined => {
    const {user} = useAuth0();
    return useMemo(() => user?.sub ? {
        _id: user.sub,
        username: user.email || user.name || '',
        name: user.given_name || user.nickname || user.name || user.email || '',
    } : undefined, [user]);
};

export const useLoggedIn = () => {
    const {isAuthenticated, isLoading} = useAuth0();
    return isAuthenticated && !isLoading;
};

export const useIsAuthenticationLoading = () => useAuth0().isLoading;
