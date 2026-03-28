import { Router } from 'express';
import { validateBody, validateOwnership, parseQueryParams, ApiController, apiLogging } from '@consus/node-core';
import { PokemonFormModel } from './pokemonForm.model';
import { pokemonFormValidationSchema } from './pokemonForm.validation';
import { pokemonFormMessages } from './pokemonForm.messages';
import { logger } from '../core/logger';
import { addUserIdToQuery, addUserToBody, validateToken } from '../user/user.middleware';
import { validateAdmin } from "../user/roles/role.middlewares";
import { syncPokemonForms } from './pokemonForm.service';

export const pokemonFormRouter = Router();

const pokemonFormController = ApiController(PokemonFormModel, {
    created: pokemonFormMessages.SAVE_SUCCESSFULLY,
    updated: pokemonFormMessages.UPDATED_SUCCESSFULLY,
    removed: pokemonFormMessages.REMOVED_SUCCESSFULLY,
    notFound: pokemonFormMessages.NOT_FOUND,
}, apiLogging(logger, 'PokemonForm'));

pokemonFormRouter.use(validateToken);

pokemonFormRouter.get('', [parseQueryParams, addUserIdToQuery], pokemonFormController.all);
pokemonFormRouter.get('/:id', [parseQueryParams, addUserIdToQuery], pokemonFormController.find);

pokemonFormRouter.use(validateAdmin);

pokemonFormRouter.post('/sync', async (req, res, next) => {
    try {
        const result = await syncPokemonForms();
        res.json(result);
    } catch (e) {
        next(e);
    }
});

pokemonFormRouter.post('', [validateBody(pokemonFormValidationSchema), addUserToBody], pokemonFormController.create);
pokemonFormRouter.patch('/:id', [validateBody(pokemonFormValidationSchema), addUserToBody], pokemonFormController.update);
pokemonFormRouter.delete('/:id', [], pokemonFormController.remove);
