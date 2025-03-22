import {Document, model, Schema} from 'mongoose';
import {MonthEvent} from "./monthEvent.interface";
import {EventPokemon} from "../eventChecklists/eventChecklist.interface";

const EventPokemonSchema = new Schema({
    id: {type: String},
    description: {type: String},
    shinyAvailable: {type: Boolean},
    shinyBoost: {type: Boolean}
});

const EventBonusSchema = new Schema({
    type: {type: String, enum: ['exp', 'evolution', 'stardust', 'candy', 'hatch', 'lure', 'incense', 'trade']},
    multiplier: {type: Number}
});

const RaidSchema = new Schema({
    pokemon: EventPokemonSchema,
    level: {type: Number}
});

const EggSchema = new Schema({
    pokemon: EventPokemonSchema,
    kms: {type: Number}
});

const FieldResearchSchema = new Schema({
    pokemon: EventPokemonSchema,
    research: {type: String}
});

export const MonthEventSchema: Schema = new Schema(
    {
        name: {type: String},
        startDate: {type: Date},
        endDate: {type: Date},
        type: {type: String, enum: ['featured', 'legendary', 'dynamax', 'week', 'weekRaid', 'weekDynamax', 'communityDay']},
        pokemons: [EventPokemonSchema],
        bonus: EventBonusSchema,
        communityType: {type: String, enum: ['normal', 'classic']},
        bonuses: [EventBonusSchema],
        fieldResearches: [FieldResearchSchema],
        raids: [RaidSchema],
        eggs: [EggSchema],
        incense: [EventPokemonSchema],
        lure: [EventPokemonSchema],
        wilds: [EventPokemonSchema],
        snapshots: [EventPokemonSchema]
    }
);

export const MonthEventModel = model<MonthEvent & Document>('MonthEvent', MonthEventSchema, 'monthEvents');
