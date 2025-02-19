import {Document, model, Schema} from 'mongoose';
import { EventChecklist } from "./eventChecklist.interface";

const PokemonSchema = new Schema({
    id: String,
    description: String,
})

const BiomeSchema = new Schema({
    name: String,
    icon: String,
    color: String,
    schedules: [[String]],
    pokemons: [PokemonSchema],
});

const RaidSchema = new Schema({
    schedules: [[String]],
    level: Number,
    pokemons: [PokemonSchema],
});

const EggSchema = new Schema({
    km: Number,
    pokemons: [PokemonSchema],
});

const CommonSchema = new Schema({
    pokemons: [PokemonSchema],
});

export const EventChecklistSchema = new Schema({
    key: String,
    name: String,
    biomes: [BiomeSchema],
    raids: [RaidSchema],
    eggs: [EggSchema],
    commons: CommonSchema,
    unowns: CommonSchema,
});

export const EventChecklistModel = model<EventChecklist & Document>('EventChecklist', EventChecklistSchema, 'eventChecklists');
