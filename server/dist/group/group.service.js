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
exports.GroupService = void 0;
const group_model_1 = require("./group.model");
const all = () => __awaiter(void 0, void 0, void 0, function* () {
    return yield group_model_1.GroupModel.find({ userId: { $exists: false } }).lean().exec();
});
const findUntilGeneration = (generationNumber) => __awaiter(void 0, void 0, void 0, function* () {
    return yield group_model_1.GroupModel.aggregate([
        { $match: { userId: { $exists: false } } },
        { $match: { 'pokemons.generation.number': { $lte: generationNumber } } },
        { $unwind: '$pokemons' },
        { $match: { 'pokemons.generation.number': { $lte: generationNumber } } },
        {
            $group: {
                _id: '$_id',
                order: { $first: '$order' },
                userId: { $first: '$userId' },
                pokemons: { $push: '$pokemons' },
                providers: { $first: '$providers' },
            },
        },
        { $sort: { order: 1 } },
    ]);
});
exports.GroupService = {
    all,
    findUntilGeneration
};
//# sourceMappingURL=group.service.js.map