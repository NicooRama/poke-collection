"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PokemonFromCollectionModel = exports.CollectionSchema = void 0;
const mongoose_1 = require("mongoose");
exports.CollectionSchema = new mongoose_1.Schema({
    collectionId: String,
    userId: String,
    id: Number,
    region: String,
    variant: String,
    quantity: Number,
    observations: [String]
});
exports.PokemonFromCollectionModel = (0, mongoose_1.model)('PokemonFromCollection', exports.CollectionSchema, 'pokesCollected');
//# sourceMappingURL=pokemonFromCollection.model.js.map