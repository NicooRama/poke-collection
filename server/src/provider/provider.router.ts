import {Router} from "express";
import {validateBody, validateOwnership} from "@consus/node-core";
import {parseQueryParams} from "@consus/node-core";
import {ApiController, apiLogging} from "@consus/node-core";
import {ProviderModel} from "./provider.model";
import {providerValidationSchema} from "./provider.validation";
import {providerMessages} from "./provider.messages";
import {logger} from "../core/logger";
import {addUserIdToQuery, addUserToBody, validateToken} from "../user/user.middleware";

export const providerRouter = Router();

const providerController = ApiController(ProviderModel, {
    created: providerMessages.SAVE_SUCCESSFULLY,
    updated: providerMessages.UPDATED_SUCCESSFULLY,
    removed: providerMessages.REMOVED_SUCCESSFULLY,
    notFound: providerMessages.NOT_FOUND,
}, apiLogging(logger, 'Provider'));

providerRouter.use(validateToken);

providerRouter.post('', [validateBody(providerValidationSchema), addUserToBody], providerController.create);
providerRouter.get('', [parseQueryParams, addUserIdToQuery], providerController.all);
providerRouter.get('/:id', [parseQueryParams, addUserIdToQuery], providerController.find);
providerRouter.patch('/:id', [validateBody(providerValidationSchema), validateOwnership(ProviderModel), addUserToBody], providerController.update);
providerRouter.delete('/:id', [validateOwnership(ProviderModel)], providerController.remove);
