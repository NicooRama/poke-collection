import {Status} from "../../../groups/group.interface";
import {EventPokemon} from "../eventChecklists/eventChecklist.interface";

export interface UserEventPokemon extends EventPokemon {
    desiredQuantity: number;
    quantity: number;
    status: Status;
}

export interface UserMonthEvent {
    userId: string;
    monthEventId: string;
    pokemons: UserEventPokemon[];
} 