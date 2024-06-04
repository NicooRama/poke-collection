import {Document, model, Schema} from 'mongoose';

export const ShadowPokemonSchema = new Schema({
    id: Number,
    number: Number,
    name: String,
    region: String,
}, {strict: false});

export const ShadowPokemonModel  = model<any & Document>('ShadowPokemon', ShadowPokemonSchema, 'shadowPokes');
