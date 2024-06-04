"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EvolutionChainService = void 0;
const evolutionChain_model_1 = require("./evolutionChain.model");
const save = async (evolution) => {
    return new evolutionChain_model_1.EvolutionChainModel(evolution).save();
};
const all = async (lastId) => {
    return evolutionChain_model_1.EvolutionChainModel.find({ id: { $lte: lastId } });
};
exports.EvolutionChainService = {
    save,
    all,
};
//# sourceMappingURL=evolutionChain.service.js.map