import {ApiError, LoggedRequest, MongoRequest, Result, UserRequest} from "@consus/node-core";
import {NextFunction, Response} from "express";
import {logger} from "../../core/logger";
import {RoleService} from "./role.service";

export const validateAdmin = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    logger.info('Validating adming role', {req, result: Result.IN_PROGRESS});

    const userId = req.user._id;
    let role;
    try {
        role = await RoleService.find(userId);
    } catch (e) {
        logger.error('Error found on looking for user role', {req, error: e});
        return next(e);
    }

    if(role.role === 'admin') {
        return next();
    }

    return next(new ApiError(403, 'user is not admin', "Forbidden"));
}
