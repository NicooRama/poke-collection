import {Router} from "express";
import {validateBody} from "@consus/node-core";
import {validateToken} from "../../user/user.middleware";
import {userFilterController} from "./userFilter.controller";
import {userFilterRenameValidationSchema, userFilterValidationSchema} from "./userFilter.validation";

export const userFilterRouter = Router();

userFilterRouter.use(validateToken);

userFilterRouter.get('', [], userFilterController.all);
userFilterRouter.post('', [validateBody(userFilterValidationSchema(true))], userFilterController.create);
userFilterRouter.patch('/:id', [validateBody(userFilterRenameValidationSchema)], userFilterController.rename);
userFilterRouter.delete('/:id', [], userFilterController.remove);
