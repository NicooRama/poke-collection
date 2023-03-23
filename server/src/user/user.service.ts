import {GroupModel} from "../group/group.model";
import {GenerationService} from "../generations/generation.service";
import {Generation} from "../generations/generation.interface";
import {EvolutionChain} from "../evolutionChain/evolutionChain.interface";
import {EvolutionChainService} from "../evolutionChain/evolutionChain.service";
import {PokemonService} from "../pokemon/pokemon.service";
import {ProviderService} from "../provider/provider.service";
import {GroupService} from "../group/group.service";

const isInitialized = async (userId: string): Promise<boolean> => {
    return await GroupModel.exists({userId});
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

// const initialize = async (userId: string, generationNumber: number) => {
//     if(await isInitialized(userId)) {
//         return;
//     }
//
//     const generation: Generation = await GenerationService.findByNumber(generationNumber);
//     const chains: EvolutionChain[] = await EvolutionChainService.all(generation.lastEvolutionChain);
//     const pokesArray: any[] = await PokemonService.all(generation.number);
//     const groups = [];
//
//     const pokes = new Map<number, any>();
//     pokesArray.forEach((poke) => {
//         const id = getPokemonId(poke.species?.url);
//         if(id) { pokes.set(Number(id), poke); }
//     })
//
//     for(let i = 0; i<chains.length;i++){
//         const group = buildChain(pokes, generation, chains[i].chain, []);
//         groups.push({
//             // userId,
//             pokemons: group
//         })
//     }
//     await GroupModel.insertMany(groups);
//     await ProviderService.addProvidersToUser(userId);
// }

const initialize = async (userId: string, generationNumber: number) => {
        if(await isInitialized(userId)) {
        return;
    }

    const groups = generationNumber === 9 ? await GroupService.all() : await GroupService.findUntilGeneration(generationNumber);

    await GroupModel.insertMany(groups.map((group => ({...group, _id: undefined, userId}))));
    await ProviderService.addProvidersToUser(userId);
}

export const UserService = {
    initialize,
    isInitialized
}
