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
exports.updatePokemon = exports.summary = void 0;
const node_core_1 = require("@consus/node-core");
const logger_1 = require("../core/logger");
const group_model_1 = require("./group.model");
const group_messages_1 = require("./group.messages");
const mongoose_1 = require("mongoose");
const pokemonToUpdateQuery = (pokemon) => {
    const fields = ['status', 'isOriginal', 'isBootLeg', 'isVintage', 'withBox', 'providers'];
    const prefixedObj = {};
    for (const key in pokemon) {
        if (fields.includes(key)) {
            if (pokemon[key] !== null && pokemon[key] !== undefined) {
                const prefixedKey = `pokemons.$.${key}`;
                prefixedObj[prefixedKey] = pokemon[key];
            }
        }
    }
    return prefixedObj;
};
const summary = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.info('Trying to get collection summary', {
        req,
        result: node_core_1.Result.IN_PROGRESS,
    });
    const result = yield group_model_1.GroupModel.aggregate([
        { $match: { userId: req.user._id } },
        { $unwind: '$pokemons' },
        { $group: { _id: '$pokemons.status', count: { $sum: 1 } } }
    ]);
    const counts = result.reduce((obj, item) => {
        obj[item._id] = item.count;
        return obj;
    }, {});
    const defaults = { owned: 0, pending: 0, shipped: 0 };
    const summary = Object.assign(Object.assign({}, defaults), counts);
    res.json(Object.assign(Object.assign({}, summary), { total: Object.values(summary).reduce((acc, val) => acc + val, 0) }));
    logger_1.logger.info('Collection summary found successfully', {
        req,
        result: node_core_1.Result.SUCCESS,
    });
});
exports.summary = summary;
const updatePokemon = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { id, pokemonName } = req.params;
    const pokemon = req.body;
    const params = { id, pokemonName, pokemon };
    logger_1.logger.info('Trying to update pokemon', {
        req,
        result: node_core_1.Result.IN_PROGRESS,
        params,
    });
    let updatedGroup;
    try {
        updatedGroup = yield group_model_1.GroupModel.findOneAndUpdate({
            'pokemons.name': pokemonName,
            _id: mongoose_1.Types.ObjectId(id),
        }, {
            $set: pokemonToUpdateQuery(pokemon)
        }, { new: true });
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
    logger_1.logger.info('Pokemon updated successfully', {
        req,
        result: node_core_1.Result.SUCCESS,
        params,
    });
});
exports.updatePokemon = updatePokemon;
//# sourceMappingURL=group.controller.js.map