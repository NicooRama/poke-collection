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
exports.updatePokemon = void 0;
const node_core_1 = require("@consus/node-core");
const logger_1 = require("../core/logger");
const group_model_1 = require("./group.model");
const group_messages_1 = require("./group.messages");
const mongoose_1 = require("mongoose");
const updatePokemon = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { id, pokemonName } = req.params;
    const pokemon = req.body;
    const params = { id, pokemonName, pokemon };
    logger_1.logger.info('Trying to update pokemon', {
        req,
        result: node_core_1.Result.IN_PROGRESS,
        params,
    });
    let group;
    try {
        group = yield group_model_1.GroupModel.findById(id).lean();
    }
    catch (e) {
        return next(e);
    }
    const index = group.pokemons.findIndex((pokemon) => pokemon.name === pokemonName);
    if (index < 0) {
        const error = new Error('Doesn\'t find pokemon in the group');
        logger_1.logger.error('Doesn\'t find pokemon in the group', {
            req,
            error,
            params
        });
        return next(error);
    }
    delete pokemon._id;
    group.pokemons[index] = pokemon;
    let updatedGroup;
    try {
        updatedGroup = yield group_model_1.GroupModel.findOneAndUpdate({
            //@ts-ignore
            _id: mongoose_1.Types.ObjectId(id),
        }, { $set: Object.assign({}, group) }, { new: true });
    }
    catch (error) {
        logger_1.logger.error('Error found on updated pokemon', {
            req,
            error,
            params
        });
        return next(error);
    }
    res.json({
        message: group_messages_1.groupMessages.POKEMON_UPDATE_SUCCESSFULLY,
        data: updatedGroup
    });
});
exports.updatePokemon = updatePokemon;
//# sourceMappingURL=group.controller.js.map