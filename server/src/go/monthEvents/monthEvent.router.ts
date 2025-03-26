import {Router} from "express";
import {parseQueryParams, validateBody} from "@consus/node-core";
import {monthEventValidationSchema} from "./monthEvent.validation";
import {monthEventController} from "./monthEvent.controller";
import {validateToken} from "../../user/user.middleware";
import {validateAdmin} from "../../user/roles/role.middlewares";

export const monthEventRouter = Router();

monthEventRouter.get('', [parseQueryParams], monthEventController.all);
monthEventRouter.get('/current', [parseQueryParams], monthEventController.current);
monthEventRouter.get('/next', [parseQueryParams], monthEventController.next);
monthEventRouter.get('/:id', [parseQueryParams], monthEventController.find);

monthEventRouter.use(validateToken);
monthEventRouter.use(validateAdmin);
monthEventRouter.post('', [validateBody(monthEventValidationSchema(true))], monthEventController.create);
monthEventRouter.patch('/:id', [validateBody(monthEventValidationSchema(false))], monthEventController.update);
monthEventRouter.delete('/:id', [], monthEventController.remove);
