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

export const renderEventStatus = (monthEvent: MonthEvent) => {
    const started = moment(monthEvent.startDate).isSameOrBefore(moment());
    const ended = monthEvent.endDate ? moment(monthEvent.endDate).isBefore(moment()) : false;

    if (!started && !ended) {
        return (
            <Text size={'sm'} weight={'semiBold'} textAlign={'center'}>
                <Text color='fade' tag='span'>Empieza en&nbsp;</Text>
                {moment(monthEvent.startDate).diff(moment(), 'days')}
                <Text color='fade' tag='span'>&nbsp;dias</Text>
            </Text>
        );
    }

    if (started && !ended) {
        return (
            <Text size={'sm'} weight={'semiBold'} textAlign={'center'}>
                <Text color='fade' tag='span'>Termina en </Text>
                {moment(monthEvent.endDate).diff(moment(), 'days')}
                <Text color='fade' tag='span'> dias</Text>
            </Text>
        );
    }

    if (ended) {
        return (
            <Text size={'sm'} weight={'semiBold'} textAlign={'center'}>
                <Text color='fade' tag='span'>Terminó</Text>
            </Text>
        );
    }

    return null;
};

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