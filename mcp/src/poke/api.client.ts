import { config } from '../config.js';
import { logger } from '../logger.js';

/** Tope de `limit` de la API (`DEFAULT_MAX_LIMIT` de @consus/node-core). */
export const SERVER_MAX_LIMIT = 1000;

interface CacheEntry {
    expiresAt: number;
    value: unknown;
}

/** Desenvuelve la cadena de `cause` para exponer el error de red real. */
const describeError = (error: unknown): string => {
    if (!(error instanceof Error)) {
        return String(error);
    }
    const chain: string[] = [error.message];
    let current: unknown = error.cause;
    while (current instanceof Error) {
        const code = (current as NodeJS.ErrnoException).code;
        chain.push(code ? `${code}: ${current.message}` : current.message);
        current = current.cause;
    }
    return chain.join(' <- ');
};

/**
 * Cliente HTTP contra la API de poke-collection con cache in-memory por path.
 * Los datasets que consumimos (pokes, pokébolas, formas) son catálogos casi
 * estáticos y se piden completos en cada tool, así que cachearlos evita
 * traer decenas de miles de registros por cada llamada del agente.
 */
export interface GetOptions {
    /**
     * Api key del usuario que hace la consulta. Cuando viene, la respuesta es
     * per-usuario y NO se cachea: el cache es global al proceso y mezclar datos
     * de distintos usuarios seria una fuga entre cuentas.
     */
    apiKey?: string;
}

export class PokeCollectionApiClient {
    private readonly cache = new Map<string, CacheEntry>();

    async get<T>(path: string, options: GetOptions = {}): Promise<T> {
        const apiKey = options.apiKey || config.api.apiKey;
        const cacheable = !options.apiKey;

        if (cacheable) {
            const cached = this.cache.get(path);
            if (cached && cached.expiresAt > Date.now()) {
                return cached.value as T;
            }
        }

        const url = `${config.api.url}${path}`;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), config.api.timeout);
        try {
            const response = await fetch(url, {
                headers: {
                    accept: 'application/json',
                    ...(apiKey ? { 'x-api-key': apiKey } : {}),
                },
                signal: controller.signal,
            });
            if (!response.ok) {
                throw new Error(`GET ${url} -> ${response.status} ${response.statusText}`);
            }
            const value = (await response.json()) as T;
            if (cacheable) {
                this.cache.set(path, { value, expiresAt: Date.now() + config.cacheTtl * 1000 });
            }
            logger.info('api fetch ok', { path, items: Array.isArray(value) ? value.length : undefined });
            return value;
        } catch (error) {
            // undici colapsa todo error de red en un "fetch failed" sin contexto;
            // sin la url y el `cause` no hay forma de distinguir un DNS que no
            // resuelve de un connection refused.
            throw new Error(`GET ${url} failed: ${describeError(error)}`);
        } finally {
            clearTimeout(timeout);
        }
    }

    /**
     * Un pedido que escribe (PATCH/POST). Nunca se cachea y siempre va con la
     * api key del usuario: escribir sin saber de quién es el dato no tiene sentido.
     * Un error del backend sale con su mensaje (p. ej. "La casilla ... no existe").
     */
    async send<T>(method: 'PATCH' | 'POST', path: string, body: unknown, apiKey: string): Promise<T> {
        const url = `${config.api.url}${path}`;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), config.api.timeout);
        let response: Response;
        try {
            response = await fetch(url, {
                method,
                headers: {
                    accept: 'application/json',
                    'content-type': 'application/json',
                    'x-api-key': apiKey,
                },
                body: JSON.stringify(body),
                signal: controller.signal,
            });
        } catch (error) {
            throw new Error(`${method} ${url} failed: ${describeError(error)}`);
        } finally {
            clearTimeout(timeout);
        }
        if (!response.ok) {
            const detail = await response.text().catch(() => '');
            throw new Error(`${method} ${url} -> ${response.status} ${response.statusText}${detail ? `: ${detail}` : ''}`);
        }
        logger.info('api send ok', { method, path });
        return (await response.json()) as T;
    }

    /**
     * Una lista entera, página por página.
     *
     * Desde @consus/node-core 1.2 la API corta cada pedido en 1000 documentos
     * aunque no se mande `limit`, y `pokemon-pokeballs` ya pasa de 2000: con un
     * solo pedido quedaban afuera las asociaciones cargadas más tarde (Dragapult,
     * por ejemplo). Se pide hasta que vuelve una página incompleta, porque no
     * todos los endpoints mandan `X-Total-Count`. Cada página pasa por `get`,
     * así que se cachea igual que antes.
     */
    async getAll<T>(path: string, options: GetOptions = {}): Promise<T[]> {
        const separator = path.includes('?') ? '&' : '?';
        const items: T[] = [];
        for (let offset = 0; ; offset += SERVER_MAX_LIMIT) {
            const page = await this.get<T[]>(`${path}${separator}offset=${offset}&limit=${SERVER_MAX_LIMIT}`, options);
            items.push(...page);
            if (page.length < SERVER_MAX_LIMIT) {
                return items;
            }
        }
    }

    clearCache(): void {
        this.cache.clear();
    }

    async health(): Promise<{ ok: boolean; error?: string }> {
        const url = `${config.api.url}/api/health`;
        try {
            const response = await fetch(url);
            if (response.ok) {
                return { ok: true };
            }
            return { ok: false, error: `GET ${url} -> ${response.status} ${response.statusText}` };
        } catch (error) {
            const message = `GET ${url} failed: ${describeError(error)}`;
            logger.warn('health check failed', { error: message });
            return { ok: false, error: message };
        }
    }
}
