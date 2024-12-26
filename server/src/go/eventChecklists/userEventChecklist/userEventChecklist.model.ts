import {Document, model, Schema} from "mongoose";
import {UserEventCheckList} from "./userEventChecklist.interface";

const UserEventPokemonSchema = new Schema({
    id: Number,
    description: String,
    desiredQuantity: Number,
    quantity: Number,
    status: String,
});

export const UserEventCheckListSchema = new Schema({
    userId: String,
    eventChecklist: String, //key
    pokemons: [UserEventPokemonSchema]
});

export const UserEventChecklistModel = model<UserEventCheckList & Document>('UserEventChecklist', UserEventCheckListSchema, 'userEventChecklists');
