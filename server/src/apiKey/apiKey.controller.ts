import {ApiError, LoggedRequest, Result, UserRequest} from "@consus/node-core";
import {NextFunction, Response} from "express";
import {logger} from "../core/logger";
import {ApiKeyService} from "./apiKey.service";
import {apiKeyMessages} from "./apiKey.messages";

const create = async (req: LoggedRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    logger.info('Trying to create api key', {req, result: Result.IN_PROGRESS});
    const {_id: userId} = req.user;
    /* El access token de Auth0 trae el mail solo si el tenant tiene la Action
       que agrega el claim propio: si no, queda el `sub` (lo que identifica a la
       key es `userId`, el nombre es informativo). */
    const username = req.user.username || userId;

    let created;
    try {
        created = await ApiKeyService.create(userId, username, req.body.name);
    } catch (error) {
        logger.error('Error found on creating api key', {req, error});
        return next(error);
    }

    // El campo `key` solo aparece aca: despues solo queda el hash.
    res.status(201).json({message: apiKeyMessages.SAVE_SUCCESSFULLY, data: created});
    logger.info('Api key created successfully', {req, result: Result.SUCCESS});
};

const all = async (req: LoggedRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    logger.info('Trying to list api keys', {req, result: Result.IN_PROGRESS});

    let keys;
    try {
        keys = await ApiKeyService.allByUser(req.user._id);
    } catch (error) {
        logger.error('Error found on listing api keys', {req, error});
        return next(error);
    }

    res.setHeader('X-Total-Count', keys.length);
    res.json(keys);
    logger.info('Api keys found successfully', {req, result: Result.SUCCESS});
};

const remove = async (req: LoggedRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    logger.info('Trying to revoke api key', {req, result: Result.IN_PROGRESS});

    let revoked;
    try {
        revoked = await ApiKeyService.revoke(req.user._id, req.params.id);
    } catch (error) {
        logger.error('Error found on revoking api key', {req, error});
        return next(error);
    }

    if (!revoked) {
        return next(new ApiError(404, apiKeyMessages.NOT_FOUND, "Not Found"));
    }

    res.json({message: apiKeyMessages.REMOVED_SUCCESSFULLY});
    logger.info('Api key revoked successfully', {req, result: Result.SUCCESS});
};

export const apiKeyController = {
    create,
    all,
    remove,
};
