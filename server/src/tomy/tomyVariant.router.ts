import {Router} from "express";
import {parseQueryParams, validateBody} from "@consus/node-core";
import {tomyVariantController} from "./tomyVariant.controller";
import {tomyVariantValidationSchema} from "./tomyVariant.validation";
import {normalizeTomyVariant} from "./tomyVariant.middleware";
import {validateToken} from "../user/user.middleware";
import {validateAdmin} from "../user/roles/role.middlewares";

export const tomyVariantRouter = Router();

tomyVariantRouter.get('/', [parseQueryParams], tomyVariantController.all);
tomyVariantRouter.get('/:id', [parseQueryParams], tomyVariantController.find);

// Mutations are restricted to administrators (like the go/dynamax section).
tomyVariantRouter.use(validateToken);
tomyVariantRouter.use(validateAdmin);

tomyVariantRouter.post('', [validateBody(tomyVariantValidationSchema), normalizeTomyVariant], tomyVariantController.create);
tomyVariantRouter.patch('/:id', [validateBody(tomyVariantValidationSchema), normalizeTomyVariant], tomyVariantController.update);
tomyVariantRouter.delete('/:id', [], tomyVariantController.remove);
