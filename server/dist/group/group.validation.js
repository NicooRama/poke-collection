"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.groupValidationSchema = exports.pokemonValidationSchema = void 0;
const joi_1 = __importDefault(require("joi"));
const node_core_1 = require("@consus/node-core");
const generation_validation_1 = require("../generations/generation.validation");
const group_interface_1 = require("./group.interface");
exports.pokemonValidationSchema = joi_1.default.object({
    userId: joi_1.default.string(),
    _id: joi_1.default.string(),
    name: joi_1.default.string(),
    id: joi_1.default.number(),
    image: joi_1.default.string(),
    isBootLeg: joi_1.default.boolean(),
    isOriginal: joi_1.default.boolean(),
    isVintage: joi_1.default.boolean(),
    withBox: joi_1.default.boolean(),
    status: joi_1.default.string().valid(...Object.values(group_interface_1.Status)),
    generation: generation_validation_1.generationValidationSchema,
    providers: joi_1.default.array(),
    ...node_core_1.metadataSchema,
    ...node_core_1.timemstampSchema,
});
exports.groupValidationSchema = joi_1.default.object({
    userId: joi_1.default.string(),
    pokemons: joi_1.default.array().items(exports.pokemonValidationSchema),
    providers: joi_1.default.array(),
    ...node_core_1.metadataSchema,
    ...node_core_1.timemstampSchema,
});
//# sourceMappingURL=group.validation.js.map