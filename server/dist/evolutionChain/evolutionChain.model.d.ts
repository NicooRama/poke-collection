import { Document, Schema } from 'mongoose';
import { EvolutionChain } from "./evolutionChain.interface";
export declare const EvolutionChainSchema: Schema;
export declare const EvolutionChainModel: import("mongoose").Model<EvolutionChain & Document<any, any, any>, {}, {}>;
