import {Router} from "express";
import {validateBody, validateOwnership} from "@consus/node-core";
import {parseQueryParams} from "@consus/node-core";
import {ApiController, apiLogging} from "@consus/node-core";
import {GroupModel} from "./group.model";
import {groupValidationSchema, pokemonValidationSchema} from "./group.validation";
import {groupMessages} from "./group.messages";
import {logger} from "../core/logger";
import {all, find, summary, updatePokemon} from "./group.controller";
import {normalizeFigureVariants} from "./group.middleware";
import {addUserIdToQuery, addUserToBody, validateToken} from "../user/user.middleware";

export const groupRouter = Router();

const groupController = ApiController(GroupModel, {
    created: groupMessages.SAVE_SUCCESSFULLY,
    updated: groupMessages.UPDATED_SUCCESSFULLY,
    removed: groupMessages.REMOVED_SUCCESSFULLY,
    notFound: groupMessages.NOT_FOUND,
}, apiLogging(logger, 'Group'));

groupRouter.use(validateToken);

groupRouter.get('/summary', [], summary)
groupRouter.patch('/:id/:pokemonName', [validateBody(pokemonValidationSchema), validateOwnership(GroupModel), addUserToBody, normalizeFigureVariants], updatePokemon);
groupRouter.get('', [
        parseQueryParams,
        addUserIdToQuery
    ],
    all);
groupRouter.get('/:id', [parseQueryParams, addUserIdToQuery], find);
groupRouter.patch('/:id', [validateBody(groupValidationSchema), validateOwnership(GroupModel), addUserToBody, normalizeFigureVariants], groupController.update);
// groupRouter.delete('/:id', [], groupController.remove);
