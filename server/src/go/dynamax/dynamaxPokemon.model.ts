import {Document, model, Schema} from 'mongoose';

export const DynamaxPokemonSchema = new Schema({
    id: String,
    number: Number,
    name: String,
    region: String,
    type: {
        type: String,
        enum: ['dynamax', 'gigantamax'],
    },
}, {strict: false});

export const DynamaxPokemonModel = model<any & Document>('DynamaxPokemon', DynamaxPokemonSchema, 'dynamaxPokes'); 