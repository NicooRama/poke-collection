import { Document, Schema } from 'mongoose';
import { PokemonFromCollection } from "../collection.interface";
export declare const CollectionSchema: Schema;
export declare const PokemonFromCollectionModel: import("mongoose").Model<PokemonFromCollection & Document<any, any, any>, {}, {}>;
