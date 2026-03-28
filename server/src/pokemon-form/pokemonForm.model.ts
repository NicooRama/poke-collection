import { Document, model, Schema } from 'mongoose';
import { PokemonForm } from './pokemonForm.interface';

export const PokemonFormSchema: Schema = new Schema(
    {
        id: { type: Number, required: true, unique: true },
        name: { type: String, required: true },
        pokemonId: { type: Number },
        pokemonName: { type: String },
        order: { type: Number },
        image: {
            normal: String,
            shiny: String,
        },
    }
);

export const PokemonFormModel = model<PokemonForm & Document>('PokemonForm', PokemonFormSchema, 'pokemonForms');
