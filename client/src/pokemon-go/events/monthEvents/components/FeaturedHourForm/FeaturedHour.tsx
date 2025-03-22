import { MonthEvent } from "../../monthEvent.interface";
import { pokemonsListToNames } from "../../monthEvent.utils";
import { FeaturedHourForm } from "./FeaturedHourForm";

export const featuredHour = {
    getSubmitValues: (values: MonthEvent) => {
        return {
            name: `Hora destacada: ${pokemonsListToNames(values.pokemons)}`,
            startDate: values.startDate,
            endDate: values.endDate,
            pokemons: values.pokemons.map(pokemon => ({id: pokemon.id, description: pokemon.description})),
            type: values.type,
            bonuses: values.bonuses,
        }
    },
    getPokemons: (values: MonthEvent) => {
        return values.pokemons;
    },
    FormComponent: FeaturedHourForm
} 