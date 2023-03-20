import {Document, model, Schema} from 'mongoose';

export const PokemonSchema = new Schema({}, {strict: false});

export const PokemonModel  = model<any & Document>('Pokemon', PokemonSchema, 'pokes');
