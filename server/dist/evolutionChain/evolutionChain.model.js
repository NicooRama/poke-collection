"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EvolutionChainModel = exports.EvolutionChainSchema = void 0;
const mongoose_1 = require("mongoose");
exports.EvolutionChainSchema = new mongoose_1.Schema({
    id: Number,
    baby_trigger_item: mongoose_1.Schema.Types.Mixed,
    chain: mongoose_1.Schema.Types.Mixed,
});
exports.EvolutionChainModel = (0, mongoose_1.model)('EvolutionChain', exports.EvolutionChainSchema, 'evolutionChains');
//# sourceMappingURL=evolutionChain.model.js.map