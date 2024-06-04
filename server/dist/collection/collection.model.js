"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CollectionModel = exports.CollectionSchema = exports.VariantSchema = void 0;
const mongoose_1 = require("mongoose");
exports.VariantSchema = new mongoose_1.Schema({
    type: String,
    name: String,
    description: String,
});
exports.CollectionSchema = new mongoose_1.Schema({
    name: String,
    userId: String,
    description: String,
    generation: Number,
    variants: [exports.VariantSchema]
});
exports.CollectionModel = (0, mongoose_1.model)('Collection', exports.CollectionSchema, 'collections');
//# sourceMappingURL=collection.model.js.map