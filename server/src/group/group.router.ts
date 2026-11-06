import {Router} from "express";
import {validateBody} from "@consus/node-core";
import {parseQueryParams} from "@consus/node-core";
import {ApiController, apiLogging} from "@consus/node-core";
import {GroupModel} from "./group.model";
import {groupValidationSchema, pokemonValidationSchema} from "./group.validation";
import {groupMessages} from "./group.messages";
import {logger} from "../core/logger";
import {all, find, summary, updatePokemon} from "./group.controller";
import {normalizeFigureVariants} from "./group.middleware";
import {validateToken} from "../user/user.middleware";
import {optionalTokenOrApiKey} from "../apiKey/apiKey.middleware";
import {validateAdmin} from "../user/roles/role.middlewares";

export const groupRouter = Router();

const groupController = ApiController(GroupModel, {
    created: groupMessages.SAVE_SUCCESSFULLY,
    updated: groupMessages.UPDATED_SUCCESSFULLY,
    removed: groupMessages.REMOVED_SUCCESSFULLY,
    notFound: groupMessages.NOT_FOUND,
}, apiLogging(logger, 'Group'));

/*
 * El catálogo es uno solo para todos: leerlo no pide sesión, y con sesión cada
 * figura viene con el estado del usuario (`figureStates`). Lo único que se
 * guarda por usuario es ese estado; cambiar el catálogo es cosa de un admin.
 */
groupRouter.get('/summary', [optionalTokenOrApiKey], summary)
groupRouter.patch('/:id/:pokemonName', [validateToken, validateBody(pokemonValidationSchema), normalizeFigureVariants], updatePokemon);
groupRouter.get('', [optionalTokenOrApiKey, parseQueryParams], all);
groupRouter.get('/:id', [optionalTokenOrApiKey, parseQueryParams], find);
groupRouter.patch('/:id', [validateToken, validateAdmin, validateBody(groupValidationSchema), normalizeFigureVariants], groupController.update);
