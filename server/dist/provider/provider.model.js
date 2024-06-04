"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProviderModel = exports.ProviderSchema = void 0;
const mongoose_1 = require("mongoose");
exports.ProviderSchema = new mongoose_1.Schema({
    userId: String,
    name: String,
    searchPage: String,
});
exports.ProviderModel = (0, mongoose_1.model)('Provider', exports.ProviderSchema, 'providers');
//# sourceMappingURL=provider.model.js.map