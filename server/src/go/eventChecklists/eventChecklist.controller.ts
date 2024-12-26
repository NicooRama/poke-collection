import {ApiController, apiLogging} from "@consus/node-core";
import { EventChecklistModel } from "./eventChecklist.model";
import { eventChecklistMessages } from "./eventChecklist.messages";
import {logger} from "../../core/logger";

export const eventChecklistController = ApiController(EventChecklistModel, {
    created: eventChecklistMessages.SAVE_SUCCESSFULLY,
    updated: eventChecklistMessages.UPDATED_SUCCESSFULLY,
    removed: eventChecklistMessages.REMOVED_SUCCESSFULLY,
    notFound: eventChecklistMessages.NOT_FOUND,
}, apiLogging(logger, 'EventChecklist'));
