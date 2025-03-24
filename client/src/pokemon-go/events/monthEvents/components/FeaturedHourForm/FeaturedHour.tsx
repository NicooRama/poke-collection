import { MonthEvent } from "../../monthEvent.interface";
import { pokemonsListToNames } from "../../monthEvent.utils";
import { FeaturedHourForm } from "./FeaturedHourForm";

const getPokemons = (values: MonthEvent) => {
    return values.pokemons;
}

export const featuredHour = {
    getSubmitValues: (values: MonthEvent) => {
        return {
            name: `Hora destacada: ${pokemonsListToNames(getPokemons(values))}`,
            startDate: values.startDate,
            endDate: values.endDate,
            pokemons: values.pokemons.map(pokemon => ({id: pokemon.id, description: pokemon.description})),
            type: values.type,
            bonuses: values.bonuses,
        }
    },
    getPokemons: getPokemons,
    FormComponent: FeaturedHourForm,
    monthTitle: 'Horas destacadas'
} 