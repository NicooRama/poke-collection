import moment from "moment";
import { EventBonusType, EventCommunityType, EventType } from "./monthEvent.types";
import { EventBonus, MonthEvent } from "./monthEvent.interface";
import { Pokemon } from "../../../collections/collection.interface";
import { EventPokemon } from "../eventChecklists/eventChecklist.interface";
import { legendaryHour } from "./components/LegendaryHourForm/LegendaryHour";
import { featuredHour } from "./components/FeaturedHourForm/FeaturedHour";
import { StrUtils } from "@consus/js-utils";
import { dynamaxHour } from "./components/DynamaxHourForm/DynamaxHour";
import { weekEvent } from "./components/WeekEventForm/WeekEvent";
import { communityDay } from "./components/CommunityDayForm/CommunityDay";
import { raidDay } from "./components/RaidDayForm/RaidDay";
import { hatchDay } from "./components/HatchDayForm/HatchDay";

export const emptyFeatureHour = () => ({
    name: '',
    startDate: new Date(),
    endDate: new Date(),
    pokemons: [],
    bonusType: '',
})

export const emptyLegendaryHour = () => ({
    name: '',
    startDate: new Date(),
    endDate: new Date(),
    pokemons: [],
});

const eventTypeMap = {
    [EventType.Featured]: 'Hora destacada',
    [EventType.Legendary]: 'Hora legendaria', 
    [EventType.Dynamax]: 'Hora dinamax',
    [EventType.Week]: 'Evento semanal',
    [EventType.WeekRaid]: 'Incursión semanal',
    [EventType.WeekDynamax]: 'Dinamax semanal',
    [EventType.CommunityDay]: 'Día de la comunidad',
    [EventType.RaidDay]: 'Día de Incursión',
    [EventType.HatchDay]: 'Día de Eclosión',
};

export const renderEventType = (type: string) => {
    return eventTypeMap[type] || type;
}

export const monthEventTitle = (monthEvent: MonthEvent) => {
    return renderEventType(monthEvent.type);
}

export const pokemonsListToNames = (pokemons: EventPokemon[]) => {
    const names = pokemons.map(eventPokemon => StrUtils.firstCapitalize(eventPokemon.pokemon?.name));
    if (names.length <= 1) return names.join('');
    return names.slice(0, -1).join(', ') + ' y ' + names[names.length - 1];
}

const monthEventHandlerMap = {
    [EventType.Legendary]: legendaryHour,
    [EventType.Featured]: featuredHour,
    [EventType.Dynamax]: dynamaxHour,
    [EventType.Week]: weekEvent,
    [EventType.CommunityDay]: communityDay,
    [EventType.RaidDay]: raidDay,
    [EventType.HatchDay]: hatchDay
};

export const getMonthEventHandler = (type: EventType) => {
    return monthEventHandlerMap[type] || null;
}

export const getPokemonsIds = (monthEvent: MonthEvent) => {
    if(!monthEvent) return [];
    const handler = getMonthEventHandler(monthEvent.type);
    return handler.getPokemons(monthEvent).map(pokemon => pokemon.id) || [];
}

export const featuredHourBonuses = [
    EventBonusType.Exp,
    EventBonusType.Stardust, 
    EventBonusType.Candy,
    EventBonusType.Evolution,
];
const bonusLabels = {
    [EventBonusType.Exp]: 'Experiencia',
    [EventBonusType.Stardust]: 'Polvo estelar',
    [EventBonusType.Candy]: 'Caramelos',
    [EventBonusType.Evolution]: 'Experiencia al evolucionar',
    [EventBonusType.Hatch]: 'Eclosión',
    [EventBonusType.Lure]: 'Módulo Cebo',
    [EventBonusType.Incense]: 'Incienso',
    [EventBonusType.XlCandyTrade]: 'Intercambio de caramelos XL',
};

const communityDayLabels = {
    [EventCommunityType.Classic]: 'Clásico',
    [EventCommunityType.Normal]: 'Normal',
};

export const communityDayTypes = Object.values(EventCommunityType);

export const renderBonusType = (type: EventBonusType | string) => {
    return bonusLabels[type] || type;
};

export const renderBonus = (bonus: EventBonus) => {
    return `${bonusLabels[bonus.type]} x${bonus.multiplier}`;
};

export const renderFeaturedHourBonus = (type: EventBonusType | string) => {
    return `${bonusLabels[type]} x2`;
};

export const renderCommunityDay = (type: EventCommunityType | string) => {
    return communityDayLabels[type] || type;
};

export const eventBonusTypes = Object.values(EventBonusType);