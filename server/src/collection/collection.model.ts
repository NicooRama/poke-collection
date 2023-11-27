import {Document, model, Schema} from 'mongoose';
import {Collection} from "./collection.interface";

export const CollectionSchema: Schema = new Schema(
    {
        name: String,
        userId: String,
        description: String,
        generation: Number,
        pokemons: [
            {
                id: Number,
                region: String,
                variant: String,
                quantity: Number,
            }
        ]
    }
);


export const CollectionModel = model<Collection & Document>('Collection', CollectionSchema, 'collections');

