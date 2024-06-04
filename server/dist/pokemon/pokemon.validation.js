"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.pokemonValidationSchema = exports.checkPokemonExists = exports.validatePokemonOwnership = void 0;
const joi_1 = __importDefault(require("joi"));
const node_core_1 = require("@consus/node-core");
const pokemon_model_1 = require("./pokemon.model");
const node_core_2 = require("@consus/node-core");
exports.validatePokemonOwnership = (0, node_core_2.validateOwnership)(pokemon_model_1.PokemonModel);
exports.checkPokemonExists = (0, node_core_1.checkExists)(pokemon_model_1.PokemonModel, 'name');
const requiredFields = [];
const schemaToUpdate = joi_1.default.object({
    ...node_core_2.metadataSchema,
    ...node_core_2.timemstampSchema,
});
const schemaToCreate = schemaToUpdate.fork(requiredFields, field => field.required());
const pokemonValidationSchema = (forCreation) => forCreation ? schemaToCreate : schemaToUpdate;
exports.pokemonValidationSchema = pokemonValidationSchema;
//# sourceMappingURL=pokemon.validation.js.map