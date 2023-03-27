"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EvolutionChainService = void 0;
const evolutionChain_model_1 = require("./evolutionChain.model");
const save = (evolution) => __awaiter(void 0, void 0, void 0, function* () {
    return new evolutionChain_model_1.EvolutionChainModel(evolution).save();
});
const all = (lastId) => __awaiter(void 0, void 0, void 0, function* () {
    return evolutionChain_model_1.EvolutionChainModel.find({ id: { $lte: lastId } });
});
exports.EvolutionChainService = {
    save,
    all,
};
//# sourceMappingURL=evolutionChain.service.js.map