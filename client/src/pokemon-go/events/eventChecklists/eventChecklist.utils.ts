import {Biome, Egg, EventChecklist, EventPokemon, Raid} from "./eventChecklist.interface";
import {UserEventPokemon} from "./userEventChecklist.interface";
import {Pokemon} from "../../../collections/collection.interface";

export const getPokemonIds = (eventChecklist: EventChecklist): string[] => {
    if (!eventChecklist) return [];
    const pokemonSources = [eventChecklist.eggs, eventChecklist.raids, eventChecklist.biomes]
    const reducedIds: any = pokemonSources.reduce((accum, pokemonSource) => {
        return [...accum, pokemonSource.reduce((accum: any, pokemon) => {
            return [...accum, pokemon.pokemons.map(pokemon => pokemon.id)];
        }, [])];
    }, [])
    const ids: any[] = [
        ...new Set(reducedIds.flat().flat()),
        ...eventChecklist.unowns?.pokemons.map(unown => unown.id),
        ...eventChecklist.commons?.pokemons.map(pokemon => pokemon.id)];
    return ids as string[];
}

export const schedulesToString = (schedules: [[string, string]]) => {
    return schedules.map(scheduleToString).join(" / ");
}

export const scheduleToString = (schedule: [string, string]) => {
    return `${schedule[0]} - ${schedule[1]}`
}

export const getSectionName = (section: Biome | Raid | Egg, type: 'biome' | 'raid' | 'egg' | 'unown' | 'common') => {
    if (type === 'biome') return (section as Biome).name;
    if (type === 'raid') return `${(section as Raid).level} estrellas`;
    if (type === 'egg') return `${(section as Egg).km} kms`;
    return '';
}

export const findUserPokemonCb = (eventPokemon: EventPokemon) => (userPokemon: UserEventPokemon) => {
    return userPokemon.id == eventPokemon.id && userPokemon.description === eventPokemon.description;
}

export const getUserPokemon = (eventPokemon: EventPokemon, userPokes: UserEventPokemon[]): UserEventPokemon => {
    const userPokemon = userPokes.find(findUserPokemonCb(eventPokemon));
    if (!userPokemon) {
        return {
            id: eventPokemon.id,
            description: eventPokemon.description,
            status: 'pending',
            quantity: 0,
            desiredQuantity: 0
        }
    }
    return userPokemon;
}



const arrayKeys = ['biomes', 'raids', 'eggs'];
const objectKeys = ['unowns', 'commons'];

export const filterEventChecklist = (eventChecklist: EventChecklist, userPokes: UserEventPokemon[], pokes: { [id: number]: Pokemon; }, filters: {name?: string, status?: string}) => {
    if(!filters.status && !filters.name) {
        return eventChecklist;
    }
    const filteredEventChecklist = JSON.parse(JSON.stringify(eventChecklist));

    arrayKeys.forEach(key => {
        if(filteredEventChecklist[key]) {
            filteredEventChecklist[key] = filteredEventChecklist[key].map(section => {
                section.pokemons = filterPokemons(section.pokemons, userPokes, pokes, filters);
                return section;
            });
        }
    });

    objectKeys.forEach(key => {
        if(filteredEventChecklist[key]) {
            filteredEventChecklist[key].pokemons = filterPokemons(filteredEventChecklist[key].pokemons, userPokes, pokes, filters);
        }
    });

    return filteredEventChecklist;
}

const filterPokemons = (pokemons: EventPokemon[], userPokes: UserEventPokemon[], pokes: { [id: number]: Pokemon; }, filters: {name?: string, status?: string}) => {
    const {status} = filters;
    const name = filters?.name?.replace('contains:', '');
    const filtersStrategies: ((poke: EventPokemon) => boolean)[] = [];
    if(status) {
        filtersStrategies.push(poke => {
            const userPoke = userPokes.find(findUserPokemonCb(poke));
            if(!userPoke?.status && status === 'pending') {
                return true;
            }
            return userPoke?.status === status;
        })
    }

    if(name) {
        filtersStrategies.push(eventPokemon => {
            const poke = pokes[eventPokemon.id];
            return poke.name.toLowerCase().includes(name.toLowerCase());
        })
    }

    return pokemons.filter(poke => filtersStrategies.every(strategy => strategy(poke)));
}

export const emptyCommons = () => ({
    pokemons: [],
});

export const newEventPokemon = (pokemon: Pokemon) => ({
    id: pokemon.id.toString(),
    description: '',
    pokemon,
    shinyAvailable: true,
    shinyBoost: false
})

export const newBiome = () => ({
    name: '',
    schedules: [],
    pokemons: []
})

export const emptyRaid = () => ({
    level: null,
    schedules: [],
    pokemons: []
})

export const emptyEgg = () => ({
    km: null,
    pokemons: []
})
