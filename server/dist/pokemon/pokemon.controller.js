"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pokemonController = void 0;
const node_core_1 = require("@consus/node-core");
const logger_1 = require("../core/logger");
const pokemon_service_1 = require("./pokemon.service");
const loggingChain = (0, node_core_1.apiLogging)(logger_1.logger, 'Pokemon chain evolution');
const groupByEvolutionChain = async (req, res, next) => {
    loggingChain.all.start(req);
    const { generation } = req.params;
    let pokemons;
    try {
        pokemons = await pokemon_service_1.PokemonService.groupByEvolutionChain(Number(generation), req.mongoParams);
    }
    catch (e) {
        loggingChain.all.error(req, e);
        return next(e);
    }
    let count = 0;
    try {
        count = await pokemon_service_1.PokemonService.countGroupByEvolutionChain(Number(generation), req.mongoParams);
    }
    catch (error) {
        loggingChain.all.countError(req, error);
        return next(error);
    }
    res.setHeader('X-Total-Count', count);
    res.json(pokemons);
    loggingChain.all.finish(req);
};
exports.pokemonController = {
    groupByEvolutionChain
};
//# sourceMappingURL=pokemon.controller.js.map