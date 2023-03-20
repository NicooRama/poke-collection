import {Document, model, Schema} from 'mongoose';
import {EvolutionChain} from "./evolutionChain.interface";

export const EvolutionChainSchema: Schema = new Schema({
    id: Number,
    baby_trigger_item: Schema.Types.Mixed,
    chain: Schema.Types.Mixed,
});

export const EvolutionChainModel = model<EvolutionChain & Document>('EvolutionChain', EvolutionChainSchema, 'evolutionChains');

