"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pokemonController = void 0;
const node_core_1 = require("@consus/node-core");
const logger_1 = require("../core/logger");
const pokemon_service_1 = require("./pokemon.service");
const loggingPoke = (0, node_core_1.apiLogging)(logger_1.logger, 'Pokemon');
const loggingChain = (0, node_core_1.apiLogging)(logger_1.logger, 'Pokemon chain evolution');
const loggingChainIds = (0, node_core_1.apiLogging)(logger_1.logger, 'Pokemon chain evolution ids');
const allByPokedex = async (req, res, next) => {
    loggingPoke.all.start(req);
    const { generation, collectionId } = req.params;
    const userId = req.user._id;
    let pokemons;
    try {
        pokemons = await pokemon_service_1.PokemonService.allByPokedex(userId, collectionId, Number(generation), req.mongoParams);
    }
    catch (e) {
        loggingPoke.all.error(req, e);
        return next(e);
    }
    let count = 0;
    try {
        count = await pokemon_service_1.PokemonService.countAllByPokedex(userId, collectionId, Number(generation), req.mongoParams);
    }
    catch (error) {
        loggingPoke.all.countError(req, error);
        return next(error);
    }
    res.setHeader('X-Total-Count', count);
    res.json(pokemons);
    loggingPoke.all.finish(req);
};
const groupByEvolutionChain = async (req, res, next) => {
    loggingChain.all.start(req);
    const { generation, collectionId } = req.params;
    const userId = req.user._id;
    let pokemons;
    try {
        pokemons = await pokemon_service_1.PokemonService.groupByEvolutionChain(userId, collectionId, Number(generation), req.mongoParams);
    }
    catch (e) {
        loggingChain.all.error(req, e);
        return next(e);
    }
    let count = 0;
    try {
        count = await pokemon_service_1.PokemonService.countGroupByEvolutionChain(userId, collectionId, Number(generation), req.mongoParams);
    }
    catch (error) {
        loggingChain.all.countError(req, error);
        return next(error);
    }
    res.setHeader('X-Total-Count', count);
    res.json(pokemons);
    loggingChain.all.finish(req);
};
const getEvolutionChainIds = async (req, res, next) => {
    loggingChainIds.all.start(req);
    const { generation, collectionId } = req.params;
    const userId = req.user._id;
    let ids;
    try {
        ids = await pokemon_service_1.PokemonService.getEvolutionChainIds(userId, collectionId, Number(generation), req.mongoParams);
    }
    catch (e) {
        loggingChainIds.all.error(req, e);
        return next(e);
    }
    res.json(ids);
    loggingChainIds.all.finish(req);
};
exports.pokemonController = {
    groupByEvolutionChain,
    getEvolutionChainIds,
    allByPokedex
};
//# sourceMappingURL=pokemon.controller.js.map