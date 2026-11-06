import {NextFunction, Request, Response} from 'express';
import {
    addUserToBody as addUserToBodyCore,
    addUserIdToQuery as addUserIdToQueryCore,
    checkAuth0Jwt,
    UserRequest,
} from '@consus/node-core';

import {config} from "../core/config";

const checkJwt = checkAuth0Jwt({domain: config.auth0.domain, audience: config.auth0.audience});

/**
 * Pasa el token de Auth0 a `req.user`.
 *
 * Es el `auth0ToUserRequest` de node-core, pero sin asumir que el token trae el
 * claim propio (`AUTH0_CUSTOM_KEY`): ese claim lo agrega una Action del tenant, y
 * sin ella el de node-core explota leyendo `.email` de `undefined`. Solo hace
 * falta el `sub`; el mail es informativo. Igual que en el diario y kaizen.
 */
const auth0ToUser = (req: UserRequest & { auth?: any }, res: Response, next: NextFunction) => {
    if (req.auth?.sub === undefined) {
        return next();
    }
    req.user = {
        _id: req.auth.sub,
        username: req.auth[config.auth0.customKey]?.email || req.auth.email,
    } as any;
    next();
};

/**
 * Valida el access token de Auth0 y deja el usuario en `req.user`. Un token
 * ausente o inválido termina en 401 (lo traduce `auth0ErrorMiddleware` en app.ts).
 *
 * Se arma como un solo middleware con callback (y no como array) porque
 * `validateTokenOrApiKey` lo llama a mano.
 */
export const validateToken = (req: Request, res: Response, next: NextFunction) => {
    checkJwt(req as any, res, (error?: unknown) => {
        if (error) return next(error);
        auth0ToUser(req as any, res, next);
    });
};

export const addUserToBody = addUserToBodyCore();
export const addUserIdToQuery = addUserIdToQueryCore({exclusive: true});
