import {LoggedRequest, MongoRequest, UserRequest} from "@consus/node-core";
import {Response, NextFunction} from "express";

export const addCollectionIdToQuery = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    req.mongoParams.query.collectionId = req.params.id;
    next();
}
