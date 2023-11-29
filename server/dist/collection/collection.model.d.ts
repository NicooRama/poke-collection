import { Document, Schema } from 'mongoose';
import { Collection } from "./collection.interface";
export declare const CollectionSchema: Schema;
export declare const CollectionModel: import("mongoose").Model<Collection & Document<any, any, any>, {}, {}>;
