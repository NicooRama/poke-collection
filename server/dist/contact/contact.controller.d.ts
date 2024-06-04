import { NextFunction, Response } from "express";
import { LoggedRequest, MongoRequest } from "@consus/node-core";
export declare const ContactController: {
    reasons: (req: LoggedRequest & MongoRequest, res: Response, next: NextFunction) => Promise<void>;
};
