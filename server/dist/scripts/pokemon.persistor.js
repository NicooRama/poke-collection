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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongo_1 = require("../core/mongo");
const axios_1 = __importDefault(require("axios"));
const generation_service_1 = require("../generations/generation.service");
const pokemon_service_1 = require("../pokemon/pokemon.service");
const findGeneration = (generations, pokemonId) => {
    for (let i = 0; i < generations.length; i++) {
        if (pokemonId <= generations[i].lastPokemon) {
            return generations[i];
        }
    }
    ;
    return generations[generations.length - 1];
};
const main = () => __awaiter(void 0, void 0, void 0, function* () {
    yield (0, mongo_1.connectToMongo)();
    const generations = yield generation_service_1.GenerationService.all();
    generations.sort((a, b) => a.number - b.number);
    const ids = [...(Array(1010)).keys()];
    ids.shift();
    console.log("Looking for chains data");
    for (let i = 0; i < ids.length; i++) {
        const id = ids[i];
        console.log(`Looking for pokemon [${id}]`);
        let response;
        try {
            response = yield axios_1.default.get(`https://pokeapi.co/api/v2/pokemon/${id}`);
        }
        catch (e) {
            console.log(`Error found looking for pokemon ${[id]}`);
            continue;
        }
        const pokemon = response.data;
        pokemon.generation = findGeneration(generations, id);
        console.log(`Persisting pokemon [${pokemon.id}]`);
        try {
            yield pokemon_service_1.PokemonService.save(pokemon);
        }
        catch (e) {
            console.log(`Error found persisting pokemon ${[pokemon.id]}`);
            continue;
        }
        console.log(`Pokemon ${[pokemon.id]} persisted successfully`);
    }
});
main();
//# sourceMappingURL=pokemon.persistor.js.map