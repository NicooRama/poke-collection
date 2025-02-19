import {Router} from "express";
import {roleController} from "./role.controller";
import {validateToken} from "../user.middleware";

export const roleRouter = Router();

roleRouter.use(validateToken);
roleRouter.get('', [], roleController.find);
