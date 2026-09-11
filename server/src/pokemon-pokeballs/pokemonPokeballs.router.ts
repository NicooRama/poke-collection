import { Router } from 'express';
import { ApiController, apiLogging, parseQueryParams, validateBody } from '@consus/node-core';
import { PokemonPokeballsModel } from './pokemonPokeballs.model';
import { pokemonPokeballsValidationSchema } from './pokemonPokeballs.validation';
import { pokemonPokeballsMessages } from './pokemonPokeballs.messages';
import { logger } from '../core/logger';
import { addUserToBody, validateToken } from '../user/user.middleware';
import { validateAdmin } from '../user/roles/role.middlewares';

export const pokemonPokeballsRouter = Router();

const pokemonPokeballsController = ApiController(PokemonPokeballsModel, {
    created: pokemonPokeballsMessages.SAVE_SUCCESSFULLY,
    updated: pokemonPokeballsMessages.UPDATED_SUCCESSFULLY,
    removed: pokemonPokeballsMessages.REMOVED_SUCCESSFULLY,
    notFound: pokemonPokeballsMessages.NOT_FOUND,
}, apiLogging(logger, 'PokemonPokeballs'));



/*
 * Las lecturas son públicas: qué pokeball le va a cada pokémon es un catálogo
 * global, igual que /pokeballs. No llevan `addUserIdToQuery` porque estos
 * documentos no tienen `userId`: filtrar por él dependía de que mongoose
 * descartara la clave desconocida, y sin sesión el valor es `undefined`.
 *
 * Escribir sigue siendo cosa de un admin: ver `validateToken` + `validateAdmin`
 * más abajo.
 */
pokemonPokeballsRouter.get('', [parseQueryParams], pokemonPokeballsController.all);
pokemonPokeballsRouter.get('/:id', [parseQueryParams], pokemonPokeballsController.find);

pokemonPokeballsRouter.use(validateToken);
pokemonPokeballsRouter.use(validateAdmin);

pokemonPokeballsRouter.post('', [validateBody(pokemonPokeballsValidationSchema), addUserToBody], pokemonPokeballsController.create);
pokemonPokeballsRouter.patch('/:id', [validateBody(pokemonPokeballsValidationSchema), addUserToBody], pokemonPokeballsController.update);
pokemonPokeballsRouter.delete('/:id', [], pokemonPokeballsController.remove);
