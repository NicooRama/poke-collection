"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PokemonModel = exports.PokemonSchema = void 0;
const mongoose_1 = require("mongoose");
exports.PokemonSchema = new mongoose_1.Schema({}, { strict: false });
exports.PokemonModel = (0, mongoose_1.model)('Pokemon', exports.PokemonSchema, 'pokes');
//# sourceMappingURL=pokemon.model.js.map