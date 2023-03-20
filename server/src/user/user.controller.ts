import {NextFunction, Response} from "express";
import {UserRequest} from "@consus/node-core";
import {UserService} from "./user.service";

const instantiate = async (req: UserRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        await UserService.initialize(req.user._id, req.body.generation)
    } catch (e) {
        return next(e);
    };

    res.status(200).send();
}

const isInstantiate = async (req: UserRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const response = await UserService.isInitialized(req.user._id)
        res.send(response);
    } catch (e) {
        return next(e);
    }
}

export const UserController = {
    instantiate,
    isInstantiate,
}
