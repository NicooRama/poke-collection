import {Router} from "express";
import {validateToken} from "./user.middleware";
import {UserController} from "./user.controller";
import {validateBody} from "@consus/node-core";
import {instantiateValidationSchema} from "./user.validation";

export const userRouter = Router();

userRouter.use(validateToken);

userRouter.get('/instantiate', [], UserController.isInstantiate);
userRouter.post('/generations', [validateBody(instantiateValidationSchema)], UserController.instantiate);
