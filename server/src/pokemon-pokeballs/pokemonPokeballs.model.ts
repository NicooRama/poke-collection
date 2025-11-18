import { Document, model, Schema } from 'mongoose';
import { PokemonPokeballs } from './pokemonPokeballs.interface';

export const PokemonPokeballsSchema = new Schema(
    {
        pokemonId: { type: Number, required: true },
        gender: {
            type: String,
            enum: ['male', 'female', null],
            default: null,
        },
        variant: {
            type: String,
            enum: ['normal', 'shiny'],
            required: true,
        },
        formName: { type: String, default: null },
        pokeballKeys: [{ type: String, required: true }],
    },
    { timestamps: true }
);

PokemonPokeballsSchema.index(
    { pokemonId: 1, gender: 1, variant: 1, formName: 1 },
    { unique: true }
);

export const PokemonPokeballsModel = model<PokemonPokeballs & Document>(
    'PokemonPokeballs',
    PokemonPokeballsSchema,
    'pokemonPokeballs'
);
