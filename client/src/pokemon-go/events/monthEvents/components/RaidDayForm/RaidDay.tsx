import { eventPokemonValueToEventPokemon } from "../../../event.utils";
import { MonthEvent } from "../../monthEvent.interface";
import { pokemonsListToNames } from "../../monthEvent.utils";
import { RaidDayForm } from "./RaidDayForm";

const getPokemons = (values: MonthEvent) => {
    return values.raids.map(raid => raid.pokemon);
}

export const raidDay = {
    monthTitle: 'Días de Incursión',
    getSubmitValues: (values: MonthEvent) => {
        return {
            name: `Día de Incursión: ${pokemonsListToNames(getPokemons(values))}`,
            startDate: values.startDate,
            endDate: values.endDate,
            type: values.type,
            bonuses: values.bonuses,
            raids: values.raids.map(raid => ({
                pokemon: eventPokemonValueToEventPokemon(raid.pokemon),
                level: raid.level
            }))
        }
    },
    getPokemons: getPokemons,
    FormComponent: RaidDayForm,
}; 