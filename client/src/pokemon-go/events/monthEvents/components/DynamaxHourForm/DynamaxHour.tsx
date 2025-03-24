import { MonthEvent } from "../../monthEvent.interface";
import { pokemonsListToNames } from "../../monthEvent.utils";
import { DynamaxHourForm } from "./DynamaxHourForm";

const getPokemons = (values: MonthEvent) => {
    return values.raids.map(raid => raid.pokemon);
}

export const dynamaxHour = {
    getSubmitValues: (values: MonthEvent) => {
        return {
            name: `Hora dinamax: ${pokemonsListToNames(getPokemons(values))}`,
            startDate: values.startDate,
            endDate: values.endDate,
            pokemons: values.pokemons.map(pokemon => ({id: pokemon.id, description: pokemon.description})),
            type: values.type,
            raids: values.raids.map(raid => ({
                pokemon: {id: raid.pokemon.id, description: raid.pokemon.description},
                level: raid.level
            }))
        }
    },
    getPokemons: getPokemons,
    FormComponent: DynamaxHourForm,
    monthTitle: 'Horas dinamax'
} 