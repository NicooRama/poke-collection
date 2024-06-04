"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.collectionController = void 0;
const node_core_1 = require("@consus/node-core");
const collection_model_1 = require("./collection.model");
const collection_messages_1 = require("./collection.messages");
const logger_1 = require("../core/logger");
const pokemonFromCollection_model_1 = require("./pokemon/pokemonFromCollection.model");
const pokemonFromCollection_messages_1 = require("./pokemon/pokemonFromCollection.messages");
exports.collectionController = (0, node_core_1.ApiController)(collection_model_1.CollectionModel, {
    created: collection_messages_1.collectionMessages.SAVE_SUCCESSFULLY,
    updated: collection_messages_1.collectionMessages.UPDATED_SUCCESSFULLY,
    removed: collection_messages_1.collectionMessages.REMOVED_SUCCESSFULLY,
    notFound: collection_messages_1.collectionMessages.NOT_FOUND,
}, (0, node_core_1.apiLogging)(logger_1.logger, 'Collection'));
const pokemonFromCollectionLogging = (0, node_core_1.apiLogging)(logger_1.logger, 'PokemonFromCollection');
exports.collectionController.updatePokemon = async (req, res, next) => {
    const { collectionId, id: pokemonId } = req.params;
    const { region, variant, variants = {}, quantity, observations, status } = req.body;
    pokemonFromCollectionLogging.create.start(req);
    const userId = req.user._id;
    const query = {
        collectionId,
        id: pokemonId,
        userId,
        region,
        variant,
    };
    const update = {
        $set: {
            ...query,
            variants,
            quantity,
            observations,
            status
        }
    };
    const updatedPokemon = await pokemonFromCollection_model_1.PokemonFromCollectionModel.findOneAndUpdate(query, update, {
        new: true,
        upsert: true,
    }).lean();
    res.json((0, node_core_1.success)(pokemonFromCollection_messages_1.pokemonFromCollectionMessages.UPDATED_SUCCESSFULLY, updatedPokemon));
};
//# sourceMappingURL=collection.controller.js.map