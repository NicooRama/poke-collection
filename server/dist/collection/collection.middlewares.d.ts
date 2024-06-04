import { LoggedRequest, MongoRequest, UserRequest } from "@consus/node-core";
import { Response, NextFunction } from "express";
export declare const addCollectionIdToQuery: (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction) => Promise<void>;
