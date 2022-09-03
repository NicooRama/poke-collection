import {Router} from "express";
import {validateBody} from "@consus/node-core";
import {parseQueryParams} from "@consus/node-core";
import {ApiController, apiLogging} from "@consus/node-core";
import {GroupModel} from "./group.model";
import {groupValidationSchema} from "./group.validation";
import {groupMessages} from "./group.messages";
import {logger} from "../core/logger";
import {updatePokemon} from "./group.controller";
import {apiKeyValidator} from "../core/apikey.middleware";

export const groupRouter = Router();

const groupController = ApiController(GroupModel, {
    created: groupMessages.SAVE_SUCCESSFULLY,
    updated: groupMessages.UPDATED_SUCCESSFULLY,
    removed: groupMessages.REMOVED_SUCCESSFULLY,
    notFound: groupMessages.NOT_FOUND,
}, apiLogging(logger, 'Group'));


groupRouter.use(apiKeyValidator);
groupRouter.post('', [validateBody(groupValidationSchema)], groupController.create);
groupRouter.patch('/:id/:pokemonName', [], updatePokemon);
groupRouter.get('', [parseQueryParams], groupController.all);
groupRouter.get('/:id', [parseQueryParams], groupController.find);
groupRouter.patch('/:id', [validateBody(groupValidationSchema)], groupController.update);
groupRouter.delete('/:id', [], groupController.remove);
