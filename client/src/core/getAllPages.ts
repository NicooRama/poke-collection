import {apiAxiosInstance} from './axios';

/** Tope de `limit` del server (`DEFAULT_MAX_LIMIT` de @consus/node-core). */
export const SERVER_MAX_LIMIT = 1000;

/**
 * Trae una lista entera, página por página.
 *
 * Desde @consus/node-core 1.2 el server corta cada pedido en 1000 documentos,
 * aunque no se mande `limit`. Las pantallas que necesitan la lista completa
 * (catálogo, pokébolas por pokémon, buscadores) piden por acá.
 *
 * No todos los endpoints mandan `X-Total-Count`, así que se sigue hasta que vuelve
 * una página incompleta. Si quien llama manda su propio `limit`, se respeta y se
 * hace un solo pedido.
 *
 * Devuelve `any` a propósito, como el `response.data` que devolvían los servicios
 * antes: con `any[]` los hooks que arman tuplas `[data || [], isLoading]` se
 * inferían como `(boolean | any[])[]` y no compilaba quien los usa.
 */
export const getAllPages = async (url: string, params: any = {}): Promise<any> => {
    if (params?.limit !== undefined) {
        const response = await apiAxiosInstance.get(url, {params});
        return response.data || [];
    }
    const items: any[] = [];
    for (let offset = Number(params?.offset) || 0; ; offset += SERVER_MAX_LIMIT) {
        const response = await apiAxiosInstance.get(url, {
            params: {...params, offset, limit: SERVER_MAX_LIMIT},
        });
        const page: any[] = response.data || [];
        items.push(...page);
        if (page.length < SERVER_MAX_LIMIT) return items;
    }
};
