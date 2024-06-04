"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pokemonRouter = void 0;
const express_1 = require("express");
const node_core_1 = require("@consus/node-core");
const pokemon_controller_1 = require("./pokemon.controller");
const user_middleware_1 = require("../user/user.middleware");
exports.pokemonRouter = (0, express_1.Router)();
exports.pokemonRouter.use(user_middleware_1.validateToken);
exports.pokemonRouter.get('/evolution-chains/:generation/:collectionId', [node_core_1.parseQueryParams], pokemon_controller_1.pokemonController.groupByEvolutionChain);
exports.pokemonRouter.get('/evolution-chains/:generation/:collectionId/ids', [node_core_1.parseQueryParams], pokemon_controller_1.pokemonController.getEvolutionChainIds);
exports.pokemonRouter.get('/:generation/:collectionId', [node_core_1.parseQueryParams], pokemon_controller_1.pokemonController.allByPokedex);
// pokemonRouter.get('/:id', [parseQueryParams, validatePokemonOwnership], pokemonController.find);
//# sourceMappingURL=pokemon.router.js.map