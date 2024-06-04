"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pokemonFromCollectionController = void 0;
const node_core_1 = require("@consus/node-core");
const pokemonFromCollection_model_1 = require("./pokemonFromCollection.model");
const pokemonFromCollection_messages_1 = require("./pokemonFromCollection.messages");
const logger_1 = require("../../core/logger");
exports.pokemonFromCollectionController = (0, node_core_1.ApiController)(pokemonFromCollection_model_1.PokemonFromCollectionModel, {
    created: '',
    updated: pokemonFromCollection_messages_1.pokemonFromCollectionMessages.UPDATED_SUCCESSFULLY,
    removed: '',
    notFound: pokemonFromCollection_messages_1.pokemonFromCollectionMessages.NOT_FOUND,
}, (0, node_core_1.apiLogging)(logger_1.logger, 'PokemonFromCollection'));
//# sourceMappingURL=pokemonFromCollection.controller.js.map