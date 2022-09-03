import {Router} from "express";
import {validateBody} from "@consus/node-core";
import {parseQueryParams} from "@consus/node-core";
import {ApiController, apiLogging} from "@consus/node-core";
import {ProviderModel} from "./provider.model";
import {providerValidationSchema} from "./provider.validation";
import {providerMessages} from "./provider.messages";
import {logger} from "../core/logger";
import {apiKeyValidator} from "../core/apikey.middleware";

export const providerRouter = Router();

const providerController = ApiController(ProviderModel, {
    created: providerMessages.SAVE_SUCCESSFULLY,
    updated: providerMessages.UPDATED_SUCCESSFULLY,
    removed: providerMessages.REMOVED_SUCCESSFULLY,
    notFound: providerMessages.NOT_FOUND,
}, apiLogging(logger, 'Provider'));

providerRouter.use(apiKeyValidator);
providerRouter.post('', [validateBody(providerValidationSchema)], providerController.create);
providerRouter.get('', [parseQueryParams], providerController.all);
providerRouter.get('/:id', [parseQueryParams], providerController.find);
providerRouter.patch('/:id', [validateBody(providerValidationSchema)], providerController.update);
providerRouter.delete('/:id', [], providerController.remove);
