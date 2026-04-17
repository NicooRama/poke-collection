import {Document, model, Schema} from 'mongoose';
import {PokemonFromCollection} from "../collection.interface";

export const PokemonFromCollectionSchema: Schema = new Schema(
    {
        collectionId: String,
        userId: String,
        id: Number,
        region: String,
        variant: String,
        quantity: Number,
        observations: [String],
        status: String,
        gender: String,
        form: String,
        variants: Schema.Types.Mixed,
        isFromGo: Boolean,
        alpha: Boolean,
    }
);


export const PokemonFromCollectionModel = model<PokemonFromCollection & Document>('PokemonFromCollection', PokemonFromCollectionSchema, 'pokesCollected');

