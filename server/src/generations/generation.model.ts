import {Document, model, Schema} from 'mongoose';
import {Generation} from "./generation.interface";

export const GenerationSchema: Schema = new Schema({
    number: Number,
    firstPokemon: Number,
    lastPokemon: Number,
    lastEvolutionChain: Number,
});

export const GenerationModel = model<Generation & Document>('Generation', GenerationSchema, 'generations');

