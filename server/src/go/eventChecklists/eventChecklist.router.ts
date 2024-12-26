    import {Router} from "express";
    import {parseQueryParams, validateBody} from "@consus/node-core";
    import { EventChecklistModel } from "./eventChecklist.model";
    import { checkEventChecklistExists, eventChecklistValidationSchema, validateEventChecklistOwnership } from "./eventChecklist.validation";
    import { eventChecklistController } from "./eventChecklist.controller";
    import {addUserIdToQuery, addUserToBody, validateToken} from "../../user/user.middleware";

    export const eventChecklistRouter = Router();

    eventChecklistRouter.use(validateToken);

    // eventChecklistRouter.post('', [validateBody(eventChecklistValidationSchema(true)), checkEventChecklistExists, addUserToBody], eventChecklistController.create);
    eventChecklistRouter.get('', [parseQueryParams], eventChecklistController.all);
    eventChecklistRouter.get('/:id', [parseQueryParams], eventChecklistController.find);
    // eventChecklistRouter.patch('/:id', [validateBody(eventChecklistValidationSchema(false)), validateEventChecklistOwnership, checkEventChecklistExists, addUserToBody], eventChecklistController.update);
    // eventChecklistRouter.delete('/:id', [validateEventChecklistOwnership], eventChecklistController.remove);
