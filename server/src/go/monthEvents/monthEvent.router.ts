import {Router} from "express";
import {parseQueryParams, validateBody} from "@consus/node-core";
import {checkMonthEventExists, monthEventValidationSchema} from "./monthEvent.validation";
import {monthEventController} from "./monthEvent.controller";
import {validateToken} from "../../user/user.middleware";
import {validateAdmin} from "../../user/roles/role.middlewares";

export const monthEventRouter = Router();

monthEventRouter.use(validateToken);

monthEventRouter.get('', [parseQueryParams], monthEventController.all);
monthEventRouter.get('/:id', [parseQueryParams], monthEventController.find);

monthEventRouter.use(validateAdmin);
monthEventRouter.post('', [validateBody(monthEventValidationSchema(true)), checkMonthEventExists], monthEventController.create);
monthEventRouter.patch('/:id', [validateBody(monthEventValidationSchema(false)), checkMonthEventExists], monthEventController.update);
monthEventRouter.delete('/:id', [], monthEventController.remove);
