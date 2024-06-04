"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PokemonFromCollectionModel = exports.PokemonFromCollectionSchema = void 0;
const mongoose_1 = require("mongoose");
exports.PokemonFromCollectionSchema = new mongoose_1.Schema({
    collectionId: String,
    userId: String,
    id: Number,
    region: String,
    variant: String,
    quantity: Number,
    observations: [String],
    status: String,
    variants: mongoose_1.Schema.Types.Mixed,
});
exports.PokemonFromCollectionModel = (0, mongoose_1.model)('PokemonFromCollection', exports.PokemonFromCollectionSchema, 'pokesCollected');
//# sourceMappingURL=pokemonFromCollection.model.js.map