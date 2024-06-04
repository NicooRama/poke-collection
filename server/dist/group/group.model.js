"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GroupModel = exports.GroupSchema = void 0;
const mongoose_1 = require("mongoose");
const generation_model_1 = require("../generations/generation.model");
const ProviderSchema = new mongoose_1.Schema({
    name: String,
    options: [
        {
            pokemons: [{ name: String }, { image: String }],
            link: String,
            price: Number,
            country: String,
            favorite: Boolean,
        }
    ],
});
const PokemonSchema = new mongoose_1.Schema({
    name: String,
    id: Number,
    generation: generation_model_1.GenerationSchema,
    image: String,
    status: String,
    isOriginal: Boolean,
    isBootLeg: Boolean,
    isVintage: Boolean,
    withBox: Boolean,
    providers: [ProviderSchema]
});
exports.GroupSchema = new mongoose_1.Schema({
    order: Number,
    userId: String,
    pokemons: [PokemonSchema],
    providers: [ProviderSchema]
});
exports.GroupModel = (0, mongoose_1.model)('Group', exports.GroupSchema, 'groups');
//# sourceMappingURL=group.model.js.map