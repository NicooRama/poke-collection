import {NextFunction, Response} from "express";
import {apiLogging, LoggedRequest, MongoRequest} from "@consus/node-core";
import {logger} from "../core/logger";

const reasonLogging = apiLogging(logger, 'Reason');

const reasons = async (req: LoggedRequest & MongoRequest, res: Response, next: NextFunction): Promise<void> => {
    reasonLogging.all.start(req);
    res.json([
        'Reclamo',
        'Sugerencia',
        'Informar un error',
        'Método de donación alternativo'
    ]);
    reasonLogging.all.finish(req);
}

export const ContactController = {
    reasons,
}
