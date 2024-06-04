"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generationValidationSchema = void 0;
const joi_1 = __importDefault(require("joi"));
const node_core_1 = require("@consus/node-core");
exports.generationValidationSchema = joi_1.default.object({
    number: joi_1.default.number(),
    firstPokemon: joi_1.default.number(),
    lastPokemon: joi_1.default.number(),
    lastEvolutionChain: joi_1.default.number(),
    ...node_core_1.metadataSchema,
    ...node_core_1.timemstampSchema,
});
//# sourceMappingURL=generation.validation.js.map