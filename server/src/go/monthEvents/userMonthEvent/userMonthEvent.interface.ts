import {EventPokemon} from "../../eventChecklists/eventChecklist.interface";
import {Status} from "../../../group/group.interface";

export interface UserEventPokemon extends EventPokemon {
    desiredQuantity: number;
    quantity: number;
    status: Status;
}

export interface UserMonthEvent {
    _id?: string;
    userId: string;
    monthEventId: string;
    pokemons: UserEventPokemon[];
} 