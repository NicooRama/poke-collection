import {connectToMongo} from "../core/mongo";
import axios, {AxiosResponse} from 'axios';
import {Generation} from "../generations/generation.interface";
import {GenerationService} from "../generations/generation.service";
import {PokemonService} from "../pokemon/pokemon.service";

const findGeneration = (generations: Generation[], pokemonId: number) => {
    for(let i=0; i<generations.length;i++) {
        if(pokemonId <= generations[i].lastPokemon) {
            return generations[i];
        }
    };
    return generations[generations.length - 1];
}

const main = async () => {
    await connectToMongo();

    const generations: Generation[] = await GenerationService.all();
    generations.sort((a, b) => a.number - b.number);

    const ids = [...(Array(1010)).keys()];
    ids.shift();
    console.log("Looking for chains data");

    for(let i=0; i<ids.length; i++) {
        const id = ids[i];
        console.log(`Looking for pokemon [${id}]`)
        let response: AxiosResponse;
        try {
            response = await axios.get(`https://pokeapi.co/api/v2/pokemon/${id}`)
        } catch (e) {
            console.log(`Error found looking for pokemon ${[id]}`);
            continue;
        }
        const pokemon = response.data;
        pokemon.generation = findGeneration(generations, id);
        console.log(`Persisting pokemon [${pokemon.id}]`);
        try {
            await PokemonService.save(pokemon);
        } catch (e) {
            console.log(`Error found persisting pokemon ${[pokemon.id]}`);
            continue;
        }
        console.log(`Pokemon ${[pokemon.id]} persisted successfully`);
    }
};

main();
