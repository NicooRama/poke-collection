import {Router} from "express";
import {validateBody, validateOwnership} from "@consus/node-core";
import {parseQueryParams} from "@consus/node-core";
import {ApiController, apiLogging} from "@consus/node-core";
import {GroupModel} from "./group.model";
import {groupValidationSchema, pokemonValidationSchema} from "./group.validation";
import {groupMessages} from "./group.messages";
import {logger} from "../core/logger";
import {updatePokemon} from "./group.controller";
import {addUserIdToQuery, addUserToBody, validateToken} from "../user/user.middleware";

export const groupRouter = Router();

const groupController = ApiController(GroupModel, {
    created: groupMessages.SAVE_SUCCESSFULLY,
    updated: groupMessages.UPDATED_SUCCESSFULLY,
    removed: groupMessages.REMOVED_SUCCESSFULLY,
    notFound: groupMessages.NOT_FOUND,
}, apiLogging(logger, 'Group'));

groupRouter.use((req,res, next) => {console.log('entree'); next()})
groupRouter.use(validateToken);
groupRouter.use((req,res, next) => {console.log('entree2'); next()})

// groupRouter.post('', [
//     validateBody(groupValidationSchema),
//     addUserToBody
// ], groupController.create);
groupRouter.patch('/:id/:pokemonName', [validateBody(pokemonValidationSchema), validateOwnership(GroupModel), addUserToBody], updatePokemon);
groupRouter.get('', [parseQueryParams, addUserIdToQuery], groupController.all);
groupRouter.get('/:id', [parseQueryParams, addUserIdToQuery], groupController.find);
groupRouter.patch('/:id', [validateBody(groupValidationSchema), validateOwnership(GroupModel), addUserToBody], groupController.update);
// groupRouter.delete('/:id', [], groupController.remove);
