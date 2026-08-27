import {Router} from "express";
import {validateBody} from "@consus/node-core";
import {apiKeyController} from "./apiKey.controller";
import {apiKeyValidationSchema} from "./apiKey.validation";
import {validateToken} from "../user/user.middleware";

export const apiKeyRouter = Router();

// Las api keys se administran unicamente con el JWT del front: una api key no
// puede crear ni listar otras api keys.
apiKeyRouter.use(validateToken);

apiKeyRouter.post('', [validateBody(apiKeyValidationSchema)], apiKeyController.create);
apiKeyRouter.get('', [], apiKeyController.all);
apiKeyRouter.delete('/:id', [], apiKeyController.remove);
