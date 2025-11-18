import { Router } from 'express';
import { validateBody, validateOwnership, parseQueryParams, ApiController, apiLogging } from '@consus/node-core';
import { PokeballModel } from './pokeball.model';
import { pokeballValidationSchema } from './pokeball.validation';
import { pokeballMessages } from './pokeball.messages';
import { logger } from '../core/logger';
import { addUserIdToQuery, addUserToBody, validateToken } from '../user/user.middleware';
import { validateAdmin } from "../user/roles/role.middlewares";

export const pokeballRouter = Router();

const pokeballController = ApiController(PokeballModel, {
    created: pokeballMessages.SAVE_SUCCESSFULLY,
    updated: pokeballMessages.UPDATED_SUCCESSFULLY,
    removed: pokeballMessages.REMOVED_SUCCESSFULLY,
    notFound: pokeballMessages.NOT_FOUND,
}, apiLogging(logger, 'Pokeball'));

pokeballRouter.use(validateToken);

pokeballRouter.get('', [parseQueryParams, addUserIdToQuery], pokeballController.all);
pokeballRouter.get('/:id', [parseQueryParams, addUserIdToQuery], pokeballController.find);

pokeballRouter.use(validateAdmin);

pokeballRouter.post('', [validateBody(pokeballValidationSchema), addUserToBody], pokeballController.create);
pokeballRouter.patch('/:id', [validateBody(pokeballValidationSchema), addUserToBody], pokeballController.update);
pokeballRouter.delete('/:id', [], pokeballController.remove);
