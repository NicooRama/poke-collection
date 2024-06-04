"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.collectionValidationSchema = void 0;
const joi_1 = __importDefault(require("joi"));
const node_core_1 = require("@consus/node-core");
exports.collectionValidationSchema = joi_1.default.object({
    userId: joi_1.default.string(),
    name: joi_1.default.string().required(),
    description: joi_1.default.string().allow(''),
    generation: joi_1.default.number().required(),
    pokemons: joi_1.default.array(),
    variants: joi_1.default.array().items(joi_1.default.object({
        type: joi_1.default.string().required(),
        name: joi_1.default.string().required(),
        description: joi_1.default.string().allow('')
    })),
    ...node_core_1.metadataSchema,
    ...node_core_1.timemstampSchema,
});
//# sourceMappingURL=collection.validation.js.map