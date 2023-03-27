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
exports.UserService = void 0;
const group_model_1 = require("../group/group.model");
const provider_service_1 = require("../provider/provider.service");
const group_service_1 = require("../group/group.service");
const isInitialized = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    return yield group_model_1.GroupModel.exists({ userId });
});
const getPokemonId = (speciesUrl) => speciesUrl ? Number(speciesUrl.split('/').slice(-2, -1)[0]) : null;
const buildChain = (pokes, generation, node, chain = [], index = 0) => {
    let nodes = !node.length ? [node] : node;
    for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        const pokemonId = Number(getPokemonId(node.species.url));
        if (pokemonId <= generation.lastPokemon) {
            const pokemon = pokes.get(pokemonId);
            chain.push({
                name: pokemon.name,
                id: pokemonId,
                generation: pokemon.generation,
                image: pokemon.sprites.other["official-artwork"].front_default,
                status: 'pending'
            });
        }
    }
    if (nodes[0].evolves_to.length > 0) {
        return buildChain(pokes, generation, nodes[0].evolves_to, chain, index);
    }
    return chain;
};
const initialize = (userId, generationNumber) => __awaiter(void 0, void 0, void 0, function* () {
    if (yield isInitialized(userId)) {
        return;
    }
    const groups = generationNumber === 9 ? yield group_service_1.GroupService.all() : yield group_service_1.GroupService.findUntilGeneration(generationNumber);
    yield group_model_1.GroupModel.insertMany(groups.map(((group, order) => (Object.assign(Object.assign({}, group), { _id: undefined, userId, order })))));
    yield provider_service_1.ProviderService.addProvidersToUser(userId);
});
exports.UserService = {
    initialize,
    isInitialized
};
//# sourceMappingURL=user.service.js.map