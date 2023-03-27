import {NextFunction, Response} from "express";
import {LoggedRequest, Result, UserRequest} from "@consus/node-core";
import {UserService} from "./user.service";
import {logger} from "../core/logger";

const instantiate = async (req: UserRequest & LoggedRequest, res: Response, next: NextFunction): Promise<void> => {
    logger.info('Trying to instantiate user collection', {
        req,
        result: Result.IN_PROGRESS,
    });
    try {
        await UserService.initialize(req.user._id, req.body.generation)
    } catch (error) {
        logger.error('Error found on instantiate user collection', {
            req,
            error
        });
        return next(error);
    };

    res.status(200).send();

    logger.info('User collection found successfully', {
        req,
        result: Result.SUCCESS,
    });
}

const isInstantiate = async (req: UserRequest & LoggedRequest, res: Response, next: NextFunction): Promise<void> => {
    logger.info('Verifying if user collection is instantiate', {
        req,
        result: Result.IN_PROGRESS,
    });
    try {
        const response = await UserService.isInitialized(req.user._id)
        res.send(response);
    } catch (error) {
        logger.error('Error found on verifying if user collection is instantiate', {
            req,
            error
        });
        return next(error);
    };

    logger.info('User collection verified successfully', {
        req,
        result: Result.SUCCESS,
    });
}

export const UserController = {
    instantiate,
    isInstantiate,
}
