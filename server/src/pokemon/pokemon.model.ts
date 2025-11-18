import {Document, model, Schema} from 'mongoose';

export const PokemonSchema = new Schema({
    id: String,
    number: Number,
    name: String,
    specieId: Number,
    evolutionChainId: Number,
    generation: Number,
    image: {
        normal: String,
        shiny: String,
        normalFemale: String,
        shinyFemale: String,
    },
    region: String,
    gender: String,
    isMega: Boolean,
    isGigantamax: Boolean,
    form: {
        name: String,
        url: String,
    },
    pokedexNumbers: [{
        entryNumber: Number,
        pokedex: {
            name: String,
            url: String,
        }
    }],
}, {strict: false});

export const PokemonModel  = model<any & Document>('Pokemon', PokemonSchema, 'pokes');
