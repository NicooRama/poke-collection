export interface ApiKey {
    _id: string;
    /** Primeros caracteres del token, para reconocer cual es. */
    prefix: string;
    name: string;
    isActive: boolean;
    lastUsedAt?: string;
    createdAt?: string;
}

/**
 * Lo que devuelve el create: es la unica respuesta que trae el token en claro.
 * En la base solo queda su hash, asi que no se puede volver a consultar.
 */
export interface CreatedApiKey extends ApiKey {
    key: string;
}
