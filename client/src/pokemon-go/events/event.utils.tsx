import moment from "moment";
import { Pokemon } from "../../collections/collection.interface";
import { EventPokemon } from "./eventChecklists/eventChecklist.interface";
import { Text } from "@consus/react-ui";
import { MonthEvent } from "./monthEvents/monthEvent.interface";

export const mapEventPokemons = (eventPokemons: EventPokemon[], pokemons: Pokemon[]) => {
    return eventPokemons.map(mapEventPokemon(pokemons));
};

export const mapEventPokemon = (pokemons: Pokemon[]) => (eventPokemon: EventPokemon) => ({
    id: eventPokemon.id,
    description: eventPokemon.description,
    //@ts-ignore
    pokemon: pokemons.find(poke => poke.id == eventPokemon.id),
    shinyAvailable: eventPokemon.shinyAvailable,
    shinyBoost: eventPokemon.shinyBoost
});

export const raidLevels = [1, 3, 4, 5, 6];
export const dynamaxLevels = [1, 2, 3, 5, 6];
export const eggLevels = [2, 5, 7, 10, 12];
export const multipliers = ["2", "3", "4", "1.5", "2.5", "1/2", "1/4"];

export const eventPokemonValueToEventPokemon = (eventPokemon: EventPokemon) => {
    return {
        id: eventPokemon.id,
        description: eventPokemon.description,
        shinyAvailable: eventPokemon.shinyAvailable,
        shinyBoost: eventPokemon.shinyBoost
    }
}