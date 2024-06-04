"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GenerationModel = exports.GenerationSchema = void 0;
const mongoose_1 = require("mongoose");
exports.GenerationSchema = new mongoose_1.Schema({
    number: Number,
    firstPokemon: Number,
    lastPokemon: Number,
    lastEvolutionChain: Number,
});
exports.GenerationModel = (0, mongoose_1.model)('Generation', exports.GenerationSchema, 'generations');
//# sourceMappingURL=generation.model.js.map