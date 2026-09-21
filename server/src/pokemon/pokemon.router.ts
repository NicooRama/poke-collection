import {Router} from "express";
import {parseQueryParams} from "@consus/node-core";
import {pokemonController} from "./pokemon.controller";
import {validateToken} from "../user/user.middleware";

export const pokemonRouter = Router();

/* Público, como el resto de las lecturas de la PokeAPI: es el catálogo, no
   datos de nadie. El estado por colección, que sí es personal, va aparte en
   `/collections/pokemon-status/:pokemonId`. */
pokemonRouter.get('/:id/overview', [parseQueryParams], pokemonController.getOverview);
pokemonRouter.get('/:id/evolution-conditions', [parseQueryParams], pokemonController.getEvolutionConditions);
pokemonRouter.get('/:id/evolution-tree', [parseQueryParams], pokemonController.getEvolutionTree);
pokemonRouter.get('/evolution-chains', [parseQueryParams], pokemonController.getAllEvolutionChains);
pokemonRouter.get('/', [parseQueryParams], pokemonController.getPokemons);

pokemonRouter.use(validateToken);

pokemonRouter.get('/evolution-chains/:generation/:collectionId', [parseQueryParams], pokemonController.groupByEvolutionChain);
pokemonRouter.get('/evolution-chains/:generation/:collectionId/ids', [parseQueryParams], pokemonController.getEvolutionChainIds);
pokemonRouter.get('/:generation/:collectionId', [parseQueryParams], pokemonController.allByPokedex);
pokemonRouter.get('/regions', [parseQueryParams], pokemonController.getRegions);
// pokemonRouter.get('/:id', [parseQueryParams, validatePokemonOwnership], pokemonController.find);
