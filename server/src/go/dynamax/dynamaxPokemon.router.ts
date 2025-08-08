import { parseQueryParams, validateBody } from "@consus/node-core";
import { Router } from "express";
import { dynamaxPokemonController } from "./dynamaxPokemon.controller";
import { checkDynamaxPokemonExists, dynamaxPokemonValidationSchema } from "./dynamaxPokemon.validation";
import { validateToken } from "../../user/user.middleware";
import { validateAdmin } from "../../user/roles/role.middlewares";

export const dynamaxPokemonRouter = Router();

dynamaxPokemonRouter.get('/', [parseQueryParams], dynamaxPokemonController.all);
dynamaxPokemonRouter.get('/:id', [parseQueryParams], dynamaxPokemonController.find);

dynamaxPokemonRouter.use(validateToken);
dynamaxPokemonRouter.use(validateAdmin);

dynamaxPokemonRouter.post('', [validateBody(dynamaxPokemonValidationSchema), checkDynamaxPokemonExists], dynamaxPokemonController.create);
dynamaxPokemonRouter.patch('/:id', [validateBody(dynamaxPokemonValidationSchema), checkDynamaxPokemonExists], dynamaxPokemonController.update);
dynamaxPokemonRouter.delete('/:id', [], dynamaxPokemonController.remove);

