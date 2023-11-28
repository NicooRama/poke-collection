import {Document, model, Schema} from 'mongoose';

export const PokemonSchema = new Schema({
    id: Number,
    number: Number,
    name: String,
    specieId: Number,
    evolutionChainId: Number,
    generation: Number,
    image: {
        normal: String,
        shiny: String,
    },
    region: String,
}, {strict: false});

export const PokemonModel  = model<any & Document>('Pokemon', PokemonSchema, 'pokes');
