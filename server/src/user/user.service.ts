import {GroupModel} from "../group/group.model";
import {Generation} from "../generations/generation.interface";
import {ProviderService} from "../provider/provider.service";
import {GroupService} from "../group/group.service";

const isInitialized = async (userId: string): Promise<boolean> => {
    return !!(await GroupModel.exists({userId}));
};

const getPokemonId = (speciesUrl) => speciesUrl ? Number(speciesUrl.split('/').slice(-2,-1)[0]) : null;


const buildChain = (pokes: Map<number, any>, generation: Generation, node, chain = [], index = 0)=> {
    let nodes = !node.length ? [node] : node;
    for(let i=0; i<nodes.length; i++) {
        const node = nodes[i];
        const pokemonId = Number(getPokemonId(node.species.url));
        if(pokemonId <= generation.lastPokemon) {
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
    if(nodes[0].evolves_to.length > 0) {
        return buildChain(pokes, generation, nodes[0].evolves_to, chain, index)
    }
    return chain;
}

const initialize = async (userId: string, generationNumber: number) => {
        if(await isInitialized(userId)) {
        return;
    }

    const groups = generationNumber === 9 ? await GroupService.all() : await GroupService.findUntilGeneration(generationNumber);

    await GroupModel.insertMany(groups.map(((group, order) => ({...group, _id: undefined, userId, order}))));
    await ProviderService.addProvidersToUser(userId);
}

export const UserService = {
    initialize,
    isInitialized
}
