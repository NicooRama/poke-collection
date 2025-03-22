import { MonthEvent } from "../../monthEvent.interface"
import { WeekEventForm } from "./WeekEventForm"
import { eventPokemonValueToEventPokemon } from "../../../event.utils"

export const weekEvent = {
    getSubmitValues: (values: MonthEvent) => {
        return {
            name: values.name,
            startDate: values.startDate,
            endDate: values.endDate,
            pokemons: values.pokemons.map(eventPokemonValueToEventPokemon),
            type: values.type,
            raids: values.raids.map(raid => ({
                pokemon: eventPokemonValueToEventPokemon(raid.pokemon),
                level: raid.level
            })),
            bonuses: values.bonuses,
            fieldResearches: values.fieldResearches.map(fieldResearch => ({
                pokemon: eventPokemonValueToEventPokemon(fieldResearch.pokemon),
                research: fieldResearch.research
            })),
            eggs: values.eggs.map(egg => ({
                pokemon: eventPokemonValueToEventPokemon(egg.pokemon),
                kms: egg.kms
            })),
            incense: values.incense.map(eventPokemonValueToEventPokemon),
            lure: values.lure.map(eventPokemonValueToEventPokemon),
            wilds: values.wilds.map(eventPokemonValueToEventPokemon),
            snapshots: values.snapshots.map(eventPokemonValueToEventPokemon)
        }
    },
    getPokemons: (values: MonthEvent) => {
        return [
            ...values.raids.map(raid => raid.pokemon),
            ...values.eggs.map(egg => egg.pokemon),
            ...values.incense,
            ...values.lure,
            ...values.wilds,
            // ...values.fieldResearches.map(fieldResearch => fieldResearch.pokemon),
            ...values.snapshots
        ]
    },
    FormComponent: WeekEventForm
}