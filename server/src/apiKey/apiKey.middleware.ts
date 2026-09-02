import {ApiError, UserRequest} from "@consus/node-core";
import {NextFunction, Request, Response} from "express";
import {validateToken} from "../user/user.middleware";
import {ApiKeyService} from "./apiKey.service";
import {apiKeyMessages} from "./apiKey.messages";

const getApiKey = (req: Request): string | undefined => {
    const header = req.headers['x-api-key'];
    return Array.isArray(header) ? header[0] : header;
};

/**
 * Autentica por JWT (el flujo normal del front) o por api key (`x-api-key`),
 * que es como se identifica el MCP. Deja `req.user` igual en los dos casos, asi
 * los controllers no se enteran de por donde entro el request.
 *
 * El JWT tiene prioridad: si no vino api key, delegamos en validateToken.
 *
 * La firma usa el `Request` de express (y castea adentro) para que sirva como
 * RequestHandler en los arrays de middlewares del router.
 */
export const validateTokenOrApiKey = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    const apiKey = getApiKey(req);

    if (!apiKey) {
        return validateToken(req as any, res, next);
    }

    let user;
    try {
        user = await ApiKeyService.resolveUser(apiKey);
    } catch (error) {
        return next(error);
    }

    if (!user) {
        return next(new ApiError(401, apiKeyMessages.INVALID, "Unauthorized"));
    }

    (req as UserRequest).user = user;
    return next();
};

const hasBearerToken = (req: Request): boolean => {
    const header = req.headers.authorization;
    // Al cerrar sesion el front deja el header en `Bearer ` (vacio) en vez de
    // borrarlo, asi que no alcanza con chequear que exista.
    return !!header && header.replace(/^Bearer\s*/i, '').trim().length > 0;
};

/**
 * Igual que `validateTokenOrApiKey` pero para endpoints publicos que ademas
 * personalizan la respuesta si hay sesion: sin credenciales sigue como anonimo,
 * y con credenciales invalidas o vencidas tampoco corta el request — deja
 * `req.user` sin definir y el controller decide que devolver.
 */
export const optionalTokenOrApiKey = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    if (!getApiKey(req) && !hasBearerToken(req)) {
        return next();
    }

    return validateTokenOrApiKey(req, res, () => next());
};
