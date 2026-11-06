import axios from "axios";
import {basename} from "../basename";

export const apiAxiosInstance = axios.create({
    baseURL: `${basename}/api`,
});

/**
 * Se resuelve cuando ya hay sesión de Auth0 y se puede pedir el token.
 *
 * Auth0 marca la sesión como iniciada ANTES de tener el access token (es una ida
 * y vuelta a Auth0): una pantalla que pide algo apenas se sabe que hay usuario
 * saldría sin `Authorization` y se comería un 401. Mismo mecanismo que el diario
 * y kaizen.
 */
let markSessionReady: () => void = () => undefined;
const sessionReady = new Promise<void>((resolve) => {
    markSessionReady = resolve;
});

/* Sin sesión no hay que esperar nada: lo marca `useAuth0Session` cuando Auth0
   termina de revisar y no hay usuario. */
export const markAnonymousSession = () => markSessionReady();

/* Con tope: si la sesión nunca llega, el pedido sale igual (anónimo, o con un 401
   visible) en vez de dejar la pantalla cargando para siempre. */
const waitForSession = (timeoutMs = 5000): Promise<unknown> =>
    Promise.race([sessionReady, new Promise((resolve) => setTimeout(resolve, timeoutMs))]);

type TokenGetter = () => Promise<string | undefined>;

let getToken: TokenGetter | undefined;

/**
 * Lo llama la sesión de Auth0 apenas hay usuario. Cada pedido pide el token al
 * SDK (que lo tiene en caché y lo renueva con el refresh token cuando vence), así
 * una pestaña abierta varios días no queda con un token viejo.
 */
export const setTokenGetter = (getter: TokenGetter) => {
    getToken = getter;
    markSessionReady();
};

export const clearTokenGetter = () => {
    getToken = undefined;
};

/* El header se pone en cada pedido (y no en los defaults) porque axios fusiona
   los defaults ANTES de correr los interceptores. */
apiAxiosInstance.interceptors.request.use(async (request) => {
    await waitForSession();
    if (getToken) {
        try {
            const token = await getToken();
            if (token) {
                request.headers = {...request.headers, Authorization: `Bearer ${token}`};
            }
        } catch {
            // Sesión vencida: `useAuth0Session` ya mandó a ingresar de nuevo. El
            // pedido sale sin token y el server lo trata como anónimo o con 401.
        }
    }
    return request;
});
