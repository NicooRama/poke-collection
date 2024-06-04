import { NextFunction, Response } from "express";
import { LoggedRequest, UserRequest } from "@consus/node-core";
export declare const UserController: {
    instantiate: (req: UserRequest & LoggedRequest, res: Response, next: NextFunction) => Promise<void>;
    isInstantiate: (req: UserRequest & LoggedRequest, res: Response, next: NextFunction) => Promise<void>;
};
