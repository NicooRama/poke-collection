import { Document, Schema } from 'mongoose';
import { Generation } from "./generation.interface";
export declare const GenerationSchema: Schema;
export declare const GenerationModel: import("mongoose").Model<Generation & Document<any, any, any>, {}, {}>;
