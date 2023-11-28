import {Document, model, Schema} from 'mongoose';
import {PokemonFromCollection} from "../collection.interface";

export const CollectionSchema: Schema = new Schema(
    {
        collectionId: String,
        userId: String,
        id: Number,
        region: String,
        variant: String,
        quantity: Number,
        observations: [String]
    }
);


export const PokemonFromCollectionModel = model<PokemonFromCollection & Document>('PokemonFromCollection', CollectionSchema, 'pokesCollected');

