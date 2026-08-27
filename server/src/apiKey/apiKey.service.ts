import {createHash, randomBytes} from "crypto";
import {ApiKeyModel} from "./apiKey.model";
import {ApiKey, CreatedApiKey} from "./apiKey.interface";

const KEY_PREFIX = 'pk_';
const PREFIX_LENGTH = KEY_PREFIX.length + 8;

/**
 * sha256 y no bcrypt: el token lo generamos nosotros con 32 bytes de entropia,
 * asi que no hay nada que forzar por diccionario y necesitamos que el lookup
 * sea un unico indice, no un scan con comparacion por costo.
 */
export const hashKey = (key: string): string => createHash('sha256').update(key).digest('hex');

const generateKey = (): string => `${KEY_PREFIX}${randomBytes(32).toString('hex')}`;

const create = async (userId: string, username: string, name: string): Promise<CreatedApiKey> => {
    const key = generateKey();
    const created = await ApiKeyModel.create({
        keyHash: hashKey(key),
        prefix: key.slice(0, PREFIX_LENGTH),
        name,
        userId,
        username,
        isActive: true,
    });

    const {keyHash, ...rest} = created.toObject();
    // Unica vez que el token viaja en claro.
    return {...rest, key} as CreatedApiKey;
};

const allByUser = async (userId: string): Promise<Omit<ApiKey, 'keyHash'>[]> => {
    return ApiKeyModel
        .find({userId})
        .select('-keyHash')
        .sort({createdAt: -1})
        .lean();
};

const revoke = async (userId: string, id: string): Promise<boolean> => {
    const result = await ApiKeyModel.updateOne(
        {_id: id, userId},
        {$set: {isActive: false}}
    );
    return result.matchedCount > 0;
};

/**
 * Resuelve el usuario dueno de una api key. Devuelve null si no existe o esta
 * revocada. Actualiza lastUsedAt sin bloquear la request.
 */
const resolveUser = async (key: string): Promise<{ _id: string, username: string } | null> => {
    if (!key) {
        return null;
    }
    const found = await ApiKeyModel.findOne({keyHash: hashKey(key), isActive: true}).lean();
    if (!found) {
        return null;
    }

    ApiKeyModel
        .updateOne({_id: found._id}, {$set: {lastUsedAt: new Date()}})
        .catch(() => undefined);

    return {_id: found.userId, username: found.username};
};

export const ApiKeyService = {
    create,
    allByUser,
    revoke,
    resolveUser,
};
