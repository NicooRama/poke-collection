import {Router} from "express";
import {validateBody} from "@consus/node-core";
import {validateToken} from "../../../user/user.middleware";
import {userEventChecklistController} from "./userEventChecklist.controller";
import {userEventChecklistValidationSchema} from "./userEventChecklist.validation";

export const userEventChecklistRouter = Router();

userEventChecklistRouter.use(validateToken);

// userUserEventChecklistRouter.get('', [parseQueryParams, addUserIdToQuery], userEventChecklistController.all);
userEventChecklistRouter.get('/:eventChecklist', [], userEventChecklistController.find);
userEventChecklistRouter.patch('/:eventChecklist', [validateBody(userEventChecklistValidationSchema)], userEventChecklistController.upsertPokemonInChecklist);
