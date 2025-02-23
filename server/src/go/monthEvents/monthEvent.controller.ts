import {ApiController, apiLogging} from "@consus/node-core";
import { MonthEventModel } from "./monthEvent.model";
import { monthEventMessages } from "./monthEvent.messages";
import {logger} from "../../core/logger";

export const monthEventController = ApiController(MonthEventModel, {
    created: monthEventMessages.SAVE_SUCCESSFULLY,
    updated: monthEventMessages.UPDATED_SUCCESSFULLY,
    removed: monthEventMessages.REMOVED_SUCCESSFULLY,
    notFound: monthEventMessages.NOT_FOUND,
}, apiLogging(logger, 'MonthEvent'));
