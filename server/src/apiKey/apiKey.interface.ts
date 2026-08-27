export interface ApiKey {
    _id?: string;
    /**
     * Hash sha256 del token. Nunca guardamos el valor en claro: el usuario lo
     * ve una unica vez, en la respuesta del create.
     */
    keyHash: string;
    /** Primeros caracteres del token, para que el usuario reconozca cual es. */
    prefix: string;
    /** Nombre que le pone el usuario para identificarla ("MCP prod", "notebook"). */
    name: string;
    userId: string;
    username: string;
    isActive: boolean;
    lastUsedAt?: Date;
    createdAt?: Date;
    updatedAt?: Date;
}

/** Lo que devolvemos al crear: unica vez que viaja el token en claro. */
export interface CreatedApiKey extends Omit<ApiKey, 'keyHash'> {
    key: string;
}
