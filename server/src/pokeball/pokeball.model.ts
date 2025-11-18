import { Document, model, Schema } from 'mongoose';
import { Pokeball } from './pokeball.interface';

export const PokeballSchema: Schema = new Schema(
    {
        name: String,
        key: String,
        image: String,
    }
);

export const PokeballModel = model<Pokeball & Document>('Pokeball', PokeballSchema, 'pokeballs');
