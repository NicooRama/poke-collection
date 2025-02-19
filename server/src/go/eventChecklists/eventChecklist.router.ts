    import {Router} from "express";
    import {parseQueryParams, validateBody} from "@consus/node-core";
    import { EventChecklistModel } from "./eventChecklist.model";
    import { checkEventChecklistExists, eventChecklistValidationSchema, validateEventChecklistOwnership } from "./eventChecklist.validation";
    import { eventChecklistController } from "./eventChecklist.controller";
    import {addUserIdToQuery, addUserToBody, validateToken} from "../../user/user.middleware";
    import {validateAdmin} from "../../user/roles/role.middlewares";

    export const eventChecklistRouter = Router();

    eventChecklistRouter.use(validateToken);

    // eventChecklistRouter.post('', [validateBody(eventChecklistValidationSchema(true)), checkEventChecklistExists, addUserToBody], eventChecklistController.create);
    eventChecklistRouter.get('', [parseQueryParams], eventChecklistController.all);
    eventChecklistRouter.get('/:id', [parseQueryParams], eventChecklistController.find);

    eventChecklistRouter.use(validateAdmin);
    eventChecklistRouter.post('', [validateBody(eventChecklistValidationSchema(true)), checkEventChecklistExists], eventChecklistController.create);
    eventChecklistRouter.patch('/:id', [validateBody(eventChecklistValidationSchema(false)), checkEventChecklistExists], eventChecklistController.update);
    // eventChecklistRouter.delete('/:id', [validateEventChecklistOwnership], eventChecklistController.remove);
