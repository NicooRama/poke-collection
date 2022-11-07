"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.groupValidationSchema = void 0;
const joi_1 = __importDefault(require("joi"));
const node_core_1 = require("@consus/node-core");
exports.groupValidationSchema = joi_1.default.object(Object.assign(Object.assign({ pokemons: joi_1.default.array().items(joi_1.default.object({
        _id: joi_1.default.string(),
        name: joi_1.default.string(),
        image: joi_1.default.string(),
        isBootLeg: joi_1.default.boolean(),
        isOriginal: joi_1.default.boolean(),
        isVintage: joi_1.default.boolean(),
        withBox: joi_1.default.boolean(),
        status: joi_1.default.string().valid('owned', 'shipped', 'pending'),
        providers: joi_1.default.array(),
    })), providers: joi_1.default.array() }, node_core_1.metadataSchema), node_core_1.timemstampSchema));
//# sourceMappingURL=group.validation.js.map