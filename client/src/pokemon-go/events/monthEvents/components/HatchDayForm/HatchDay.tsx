import { eventPokemonValueToEventPokemon } from "../../../event.utils";
import { MonthEvent } from "../../monthEvent.interface";
import { pokemonsListToNames } from "../../monthEvent.utils";
import { HatchDayForm } from "./HatchDayForm";

const getPokemons = (values: MonthEvent) => {
    return values.eggs.map(egg => egg.pokemon);
}

export const hatchDay = {
    monthTitle: 'Días de Eclosión',
    getSubmitValues: (values: MonthEvent) => {
        return {
            name: `Día de Eclosión: ${pokemonsListToNames(getPokemons(values))}`,
            startDate: values.startDate,
            endDate: values.endDate,
            type: values.type,
            bonuses: values.bonuses,
            eggs: values.eggs.map(egg => ({
                pokemon: eventPokemonValueToEventPokemon(egg.pokemon),
                kms: egg.kms
            }))
        }
    },
    getPokemons: getPokemons,
    FormComponent: HatchDayForm,
}; 