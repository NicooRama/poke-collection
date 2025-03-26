import { eventPokemonValueToEventPokemon } from "../../../event.utils";
import { MonthEvent } from "../../monthEvent.interface";
import { pokemonsListToNames } from "../../monthEvent.utils";
import { CommunityDayForm } from "./CommunityDayForm";

const getPokemons = (values: MonthEvent) => {
    return [...values.pokemons, ...values.eggs.map(egg => egg.pokemon)];
}

export const communityDay = {
    monthTitle: 'Días de la comunidad',
    getSubmitValues: (values: MonthEvent) => {
        return {
            name: `Día de la comunidad: ${pokemonsListToNames(getPokemons(values))}`,
            startDate: values.startDate,
            endDate: values.endDate,
            type: values.type,
            communityType: values.communityType,
            bonuses: values.bonuses,
            eggs: values.eggs.map(egg => ({
                pokemon: eventPokemonValueToEventPokemon(egg.pokemon),
                kms: egg.kms
            })),
            pokemons: values.pokemons.map(eventPokemonValueToEventPokemon),
        }
    },
    getPokemons: getPokemons,
    FormComponent: CommunityDayForm,
}; 