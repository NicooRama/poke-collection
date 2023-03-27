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
exports.PokemonService = void 0;
const pokemon_model_1 = require("./pokemon.model");
const save = (pokemon) => __awaiter(void 0, void 0, void 0, function* () {
    return new pokemon_model_1.PokemonModel(pokemon).save();
});
const find = (name) => __awaiter(void 0, void 0, void 0, function* () {
    return yield pokemon_model_1.PokemonModel.findOne({ name });
});
const all = (generation) => __awaiter(void 0, void 0, void 0, function* () {
    return yield pokemon_model_1.PokemonModel.find({ 'generation.number': { $lte: generation } }).lean().exec();
});
exports.PokemonService = {
    save,
    find,
    all,
};
//# sourceMappingURL=pokemon.service.js.map