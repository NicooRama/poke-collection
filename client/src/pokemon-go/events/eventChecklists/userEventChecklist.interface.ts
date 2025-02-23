import {Status} from "../../../groups/group.interface";
import {EventPokemon} from "./eventChecklist.interface";

export interface UserEventPokemon extends EventPokemon{
    desiredQuantity: number;
    quantity: number;
    status: Status;
}

export interface UserEventCheckList {
    userId: string;
    eventChecklist: string;
    pokemons: UserEventPokemon[];
}
