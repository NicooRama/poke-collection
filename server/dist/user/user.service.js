"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const group_model_1 = require("../group/group.model");
const provider_service_1 = require("../provider/provider.service");
const group_service_1 = require("../group/group.service");
const isInitialized = async (userId) => {
    return !!(await group_model_1.GroupModel.exists({ userId }));
};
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
const initialize = async (userId, generationNumber) => {
    if (await isInitialized(userId)) {
        return;
    }
    const groups = generationNumber === 9 ? await group_service_1.GroupService.all() : await group_service_1.GroupService.findUntilGeneration(generationNumber);
    await group_model_1.GroupModel.insertMany(groups.map(((group, order) => ({ ...group, _id: undefined, userId, order }))));
    await provider_service_1.ProviderService.addProvidersToUser(userId);
};
exports.UserService = {
    initialize,
    isInitialized
};
//# sourceMappingURL=user.service.js.map