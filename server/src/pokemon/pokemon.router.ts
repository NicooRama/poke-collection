import {Router} from "express";
import {parseQueryParams} from "@consus/node-core";
import {pokemonController} from "./pokemon.controller";
import {validateToken} from "../user/user.middleware";

export const pokemonRouter = Router();

pokemonRouter.get('/:id/evolution-conditions', [parseQueryParams], pokemonController.getEvolutionConditions);

pokemonRouter.use(validateToken);

pokemonRouter.get('/', [parseQueryParams], pokemonController.getPokemons);
pokemonRouter.get('/evolution-chains/:generation/:collectionId', [parseQueryParams], pokemonController.groupByEvolutionChain);
pokemonRouter.get('/evolution-chains/:generation/:collectionId/ids', [parseQueryParams], pokemonController.getEvolutionChainIds);
pokemonRouter.get('/:generation/:collectionId', [parseQueryParams], pokemonController.allByPokedex);
pokemonRouter.get('/regions', [parseQueryParams], pokemonController.getRegions);
// pokemonRouter.get('/:id', [parseQueryParams, validatePokemonOwnership], pokemonController.find);
