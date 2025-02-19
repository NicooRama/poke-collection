import {LoggedRequest, MongoRequest, Result, UserRequest} from "@consus/node-core";
import {NextFunction, Response} from "express";
import {logger} from "../../core/logger";
import {RoleService} from "./role.service";

const find = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    logger.info('Looking for user role', {req, result: Result.IN_PROGRESS});
    if(!req.user?._id) {
        const error = new Error('User not found');
        logger.error('Error found on looking for user role', {req, error});
        return next(error);
    };
    const userId = req.user._id;
    let role;
    try {
        role = await RoleService.find(userId);
    } catch (e) {
        logger.error('Error found on looking for user role', {req, error: e});
        return next(e);
    }

    res.json(role);
    logger.info('Role found successfully', {req, result: Result.SUCCESS})
}

export const roleController = {
    find
}
