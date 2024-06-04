"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongo_1 = require("../core/mongo");
const pokemon_service_1 = require("../pokemon/pokemon.service");
const pokemonApi_service_1 = require("../pokemon/api/pokemonApi.service");
const sleep = (seconds) => {
    return new Promise(resolve => setTimeout(resolve, seconds * 1000));
};
const persistPokemon = async (id) => {
    // if(await PokemonService.exists(id)) {
    //     console.log(`Pokemon ${[id]} already persisted`);
    //     return;
    // }
    console.log(`Looking for pokemon [${id}]`);
    let pokemonFamily;
    try {
        pokemonFamily = await (0, pokemonApi_service_1.getPokemonFamilyInfo)(id);
    }
    catch (e) {
        console.log(`Error found looking for family pokemon ${[id]}`);
        return;
    }
    for (let i = 0; i < pokemonFamily.length; i++) {
        const pokemon = pokemonFamily[i];
        console.log(`Persisting pokemon [${pokemon.id}]`);
        if (await pokemon_service_1.PokemonService.exists(pokemon.id)) {
            console.log(`Pokemon ${[pokemon.id]} already persisted`);
            continue;
        }
        try {
            await pokemon_service_1.PokemonService.save(pokemon);
        }
        catch (e) {
            console.log(`Error found persisting pokemon ${[pokemon.id]}`);
            continue;
        }
        console.log(`Pokemon ${[pokemon.id]} persisted successfully`);
    }
    return true;
};
const main = async () => {
    await (0, mongo_1.connectToMongo)();
    const ids = [...(Array(1010)).keys()];
    ids.shift();
    console.log("Looking for pokemons data");
    for (let i = 0; i < ids.length; i++) {
        const id = ids[i];
        await persistPokemon(id);
        await sleep(0.5);
    }
};
const persistOnlyOnePokemon = async (id) => {
    await (0, mongo_1.connectToMongo)();
    await persistPokemon(id);
};
// main();
main();
//# sourceMappingURL=pokemon.persistor.js.map