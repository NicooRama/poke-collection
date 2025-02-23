import {Document, model, Schema} from 'mongoose';
import {MonthEvent} from "./monthEvent.interface";

const EventPokemonSchema = new Schema({
    id: {type: String},
    description: {type: String}
});

export const MonthEventSchema: Schema = new Schema(
    {
        key: {type: String},
        month: {type: Number},
        year: {type: Number},
        featuredHours: [
            {
                name: {type: String},
                startDate: {type: Date},
                endDate: {type: Date},
                pokemons: [EventPokemonSchema],
                bonusType: {type: String, enum: ['exp', 'evolution', 'stardust', 'candy']}
            }
        ],
        legendaryHours: [
            {
                name: {type: String},
                startDate: {type: Date},
                endDate: {type: Date},
                pokemons: [EventPokemonSchema]
            }
        ]
    }
);

export const MonthEventModel = model<MonthEvent & Document>('MonthEvent', MonthEventSchema, 'monthEvents');
