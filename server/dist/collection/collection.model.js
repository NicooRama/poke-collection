"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CollectionModel = exports.CollectionSchema = void 0;
const mongoose_1 = require("mongoose");
exports.CollectionSchema = new mongoose_1.Schema({
    name: String,
    userId: String,
    description: String,
    generation: Number,
    pokemons: [
        {
            id: Number,
            region: String,
            variant: String,
            quantity: Number,
        }
    ]
});
exports.CollectionModel = (0, mongoose_1.model)('Collection', exports.CollectionSchema, 'collections');
//# sourceMappingURL=collection.model.js.map