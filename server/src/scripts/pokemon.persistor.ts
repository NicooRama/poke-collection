import {connectToMongo} from "../core/mongo";
import {PokemonService} from "../pokemon/pokemon.service";
import {getPokemonFamilyInfo} from "../pokemon/api/pokemonApi.service";

const sleep = (seconds: number) => {
    return new Promise(resolve => setTimeout(resolve, seconds * 1000));
}

const persistPokemon = async (id: number) => {
    // if(await PokemonService.exists(id)) {
    //     console.log(`Pokemon ${[id]} already persisted`);
    //     return;
    // }

    console.log(`Looking for pokemon [${id}]`)
    let pokemonFamily;
    try {
        pokemonFamily = await getPokemonFamilyInfo(id);
    } catch (e) {
        console.log(e);
        console.log(`Error found looking for family pokemon ${[id]}`);
        return;
    }

    for(let i=0; i<pokemonFamily.length; i++) {
        const pokemon = pokemonFamily[i];
        console.log(`Persisting pokemon [${pokemon.id}]`);
        if(await PokemonService.exists(pokemon.id)) {
            console.log(`Pokemon ${[pokemon.id]} already persisted`);
            continue;
        }
        try {
            await PokemonService.save(pokemon);
        } catch (e) {
            console.log(`Error found persisting pokemon ${[pokemon.id]}`);
            continue;
        }
        console.log(`Pokemon ${[pokemon.id]} persisted successfully`);
    }

    return true
}

const main = async () => {
    await connectToMongo();

    const ids = [...(Array(1310)).keys()];
    ids.shift();
    console.log("Looking for pokemons data");

    for(let i=1060; i<ids.length; i++) {
        const id = ids[i];
        await persistPokemon(id);
        await sleep(0.5);
    }
};

const persistOnlyOnePokemon = async (id: number) => {
    await connectToMongo();
    await persistPokemon(id);
}

main();
// persistOnlyOnePokemon(201)
