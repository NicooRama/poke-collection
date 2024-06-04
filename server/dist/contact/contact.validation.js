"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.contactValidationSchema = void 0;
const joi_1 = __importDefault(require("joi"));
const node_core_1 = require("@consus/node-core");
const requiredFields = ['email', 'reason', 'description'];
//TODO: agregar limite de reclamos
const schemaToUpdate = joi_1.default.object({
    email: joi_1.default.string().max(100),
    reason: joi_1.default.string().max(100),
    description: joi_1.default.string().max(1000),
    ...node_core_1.metadataSchema,
    ...node_core_1.timemstampSchema,
});
const schemaToCreate = schemaToUpdate.fork(requiredFields, field => field.required());
const contactValidationSchema = (forCreation) => forCreation ? schemaToCreate : schemaToUpdate;
exports.contactValidationSchema = contactValidationSchema;
//# sourceMappingURL=contact.validation.js.map