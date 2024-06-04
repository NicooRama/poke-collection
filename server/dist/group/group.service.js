"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GroupService = void 0;
const group_model_1 = require("./group.model");
const all = async () => {
    return await group_model_1.GroupModel.find({ userId: { $exists: false } }).lean().exec();
};
const findUntilGeneration = async (generationNumber) => {
    return await group_model_1.GroupModel.aggregate([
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
};
exports.GroupService = {
    all,
    findUntilGeneration
};
//# sourceMappingURL=group.service.js.map