"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.collectionRouter = void 0;
const express_1 = require("express");
const node_core_1 = require("@consus/node-core");
const collection_model_1 = require("./collection.model");
const collection_validation_1 = require("./collection.validation");
const user_middleware_1 = require("../user/user.middleware");
const collection_controller_1 = require("./collection.controller");
const pokemonFromCollection_validation_1 = require("./pokemon/pokemonFromCollection.validation");
const pokemonFromCollection_controller_1 = require("./pokemon/pokemonFromCollection.controller");
const collection_middlewares_1 = require("./collection.middlewares");
exports.collectionRouter = (0, express_1.Router)();
exports.collectionRouter.use(user_middleware_1.validateToken);
exports.collectionRouter.post('', [(0, node_core_1.validateBody)(collection_validation_1.collectionValidationSchema), user_middleware_1.addUserToBody], collection_controller_1.collectionController.create);
exports.collectionRouter.get('', [node_core_1.parseQueryParams, user_middleware_1.addUserIdToQuery], collection_controller_1.collectionController.all);
exports.collectionRouter.get('/:id', [node_core_1.parseQueryParams, user_middleware_1.addUserIdToQuery], collection_controller_1.collectionController.find);
exports.collectionRouter.delete('/:id', [(0, node_core_1.validateOwnership)(collection_model_1.CollectionModel)], collection_controller_1.collectionController.remove);
exports.collectionRouter.patch('/:id', [(0, node_core_1.validateBody)(collection_validation_1.collectionValidationSchema), (0, node_core_1.validateOwnership)(collection_model_1.CollectionModel), user_middleware_1.addUserToBody], collection_controller_1.collectionController.update);
exports.collectionRouter.get('/:id/pokemons', [node_core_1.parseQueryParams, user_middleware_1.addUserIdToQuery, collection_middlewares_1.addCollectionIdToQuery], pokemonFromCollection_controller_1.pokemonFromCollectionController.all);
exports.collectionRouter.patch('/:collectionId/pokemons/:id', [
    (0, node_core_1.validateBody)(pokemonFromCollection_validation_1.pokemonFromCollectionValidationSchema),
    // validatePokemonOwnership,
    user_middleware_1.addUserToBody
], collection_controller_1.collectionController.updatePokemon);
//# sourceMappingURL=collection.router.js.map