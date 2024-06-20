import {Router} from "express";
import {parseQueryParams} from "@consus/node-core";
import {goBattleController} from "./goBattle.controller";

export const goBattleRouter = Router();

goBattleRouter.get('/evolution-chains', [parseQueryParams], goBattleController.groupByEvolutionChain);
// pokemonRouter.get('/go/battle/all', [parseQueryParams], goBattleController.allByPokedex);
// pokemonRouter.get('/:id', [parseQueryParams, validatePokemonOwnership], pokemonController.find);
