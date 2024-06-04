"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.providerValidationSchema = void 0;
const joi_1 = __importDefault(require("joi"));
const node_core_1 = require("@consus/node-core");
exports.providerValidationSchema = joi_1.default.object({
    userId: joi_1.default.string(),
    name: joi_1.default.string(),
    searchPage: joi_1.default.string(),
    ...node_core_1.metadataSchema,
    ...node_core_1.timemstampSchema,
});
//# sourceMappingURL=provider.validation.js.map