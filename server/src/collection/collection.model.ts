import {Document, model, Schema} from 'mongoose';
import {Collection} from "./collection.interface";

export const VariantSchema: Schema = new Schema(
    {
        type: String,
        name: String,
        description: String,
    }
);

export const CollectionSchema: Schema = new Schema(
    {
        name: String,
        userId: String,
        description: String,
        generation: Number,
        pokedexId: Number,
        type: String,
        order: Number,
        variants: [VariantSchema]
    }
);


export const CollectionModel = model<Collection & Document>('Collection', CollectionSchema, 'collections');

