import { MonthEvent } from "../../monthEvent.interface";
import { pokemonsListToNames } from "../../monthEvent.utils";
import { LegendaryHourForm } from "./LegendaryHourForm";


export const legendaryHour =  {
    getSubmitValues: (values: MonthEvent) => {
        return {
            name: `Hora legendaria: ${pokemonsListToNames(values.pokemons)}`,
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
    getPokemons: (values: MonthEvent) => {
        return values.raids.map(raid => raid.pokemon);
    },
    FormComponent: LegendaryHourForm
}