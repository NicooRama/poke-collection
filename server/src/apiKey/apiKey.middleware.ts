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
