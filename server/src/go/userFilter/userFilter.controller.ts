import {NextFunction, Response} from "express";
import {apiLogging, LoggedRequest, MongoRequest, UserRequest} from "@consus/node-core";
import {logger} from "../../core/logger";
import {UserFilterModel} from "./userFilter.model";
import {userFilterMessages} from "./userFilter.messages";

const logging = apiLogging(logger, 'UserFilter');

const all = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    logging.all.start(req);
    const userId = req.user._id;
    
    try {
        const filters = await UserFilterModel.find({ userId }).sort({ createdAt: -1 }).lean();
        res.json(filters);
        logging.all.finish(req);
    } catch (e) {
        logging.all.error(req, e);
        return next(e);
    }
}

const create = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    logging.create.start(req);
    const userId = req.user._id;
    const { filter, name } = req.body;
    
    try {
        const newFilter = await new UserFilterModel({ userId, filter, name }).save();
        res.status(201).json({
            message: userFilterMessages.SAVE_SUCCESSFULLY,
            data: newFilter
        });
        logging.create.finish(req);
    } catch (e) {
        logging.create.error(req, e);
        return next(e);
    }
}

const rename = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    logging.update.start(req);
    const userId = req.user._id;
    const { id } = req.params;
    const { name } = req.body;

    try {
        const filter = await UserFilterModel.findOneAndUpdate({ _id: id, userId }, { name }, { new: true }).lean();

        if (!filter) {
            res.status(404).json({ message: userFilterMessages.NOT_FOUND });
            return;
        }

        res.json({ message: userFilterMessages.RENAMED_SUCCESSFULLY, data: filter });
        logging.update.finish(req);
    } catch (e) {
        logging.update.error(req, e);
        return next(e);
    }
}

const remove = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    logging.remove.start(req);
    const userId = req.user._id;
    const { id } = req.params;
    
    try {
        const filter = await UserFilterModel.findOneAndDelete({ _id: id, userId });
        
        if (!filter) {
            res.status(404).json({ message: userFilterMessages.NOT_FOUND });
            return;
        }
        
        res.json({ message: userFilterMessages.REMOVED_SUCCESSFULLY });
        logging.remove.finish(req);
    } catch (e) {
        logging.remove.error(req, e);
        return next(e);
    }
}

export const userFilterController = {
    all,
    create,
    rename,
    remove,
}
