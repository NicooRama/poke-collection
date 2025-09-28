import { parseQueryParams, validateBody } from "@consus/node-core";
import { Router } from "express";
import { shadowPokemonController } from "./shadowPokemon.controller";
import { checkShadowPokemonExists, shadowPokemonValidationSchema } from "./shadowPokemon.validation";
import { validateToken } from "../../user/user.middleware";
import { validateAdmin } from "../../user/roles/role.middlewares";

export const shadowPokemonRouter = Router();

shadowPokemonRouter.get('/', [parseQueryParams], shadowPokemonController.all);
shadowPokemonRouter.get('/:id', [parseQueryParams], shadowPokemonController.find);

shadowPokemonRouter.use(validateToken);
shadowPokemonRouter.use(validateAdmin);

shadowPokemonRouter.post('', [validateBody(shadowPokemonValidationSchema), checkShadowPokemonExists], shadowPokemonController.create);
shadowPokemonRouter.patch('/:id', [validateBody(shadowPokemonValidationSchema), checkShadowPokemonExists], shadowPokemonController.update);
shadowPokemonRouter.delete('/:id', [], shadowPokemonController.remove);
