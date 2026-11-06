import {useEffect, useRef} from "react";
import {useAuth0} from "@auth0/auth0-react";
import {clearTokenGetter, markAnonymousSession, setTokenGetter} from "../core/axios";
import {basename} from "../basename";

/** Errores de Auth0 que no se arreglan reintentando: hay que volver a ingresar. */
const SESSION_EXPIRED_ERRORS = ['login_required', 'missing_refresh_token', 'invalid_grant', 'consent_required'];

const currentPath = () => {
    const {pathname, search} = window.location;
    const path = pathname.startsWith(basename) ? pathname.slice(basename.length) || '/' : pathname;
    return `${path}${search}`;
};

/**
 * Conecta la sesión de Auth0 con axios: apenas hay usuario, cada pedido saca el
 * token del SDK. Si Auth0 dice que la sesión venció (el refresh token caducó o se
 * revocó), se vuelve al login recordando dónde estaba. Igual que kaizen.
 */
export const useAuth0Session = () => {
    const {user, isAuthenticated, isLoading, getAccessTokenSilently, loginWithRedirect} = useAuth0();
    const redirecting = useRef(false);

    const userId = isAuthenticated ? user?.sub : undefined;

    useEffect(() => {
        if (isLoading) return;
        if (!userId) {
            clearTokenGetter();
            markAnonymousSession();
            return;
        }
        setTokenGetter(async () => {
            try {
                return await getAccessTokenSilently();
            } catch (error: any) {
                if (SESSION_EXPIRED_ERRORS.includes(error?.error) && !redirecting.current) {
                    redirecting.current = true;
                    await loginWithRedirect({appState: {returnTo: currentPath()}});
                }
                throw error;
            }
        });
    }, [isLoading, userId, getAccessTokenSilently, loginWithRedirect]);
};
