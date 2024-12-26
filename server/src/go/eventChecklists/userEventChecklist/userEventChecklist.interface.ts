import {EventPokemon} from "../eventChecklist.interface";
import {Status} from "../../../group/group.interface";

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
