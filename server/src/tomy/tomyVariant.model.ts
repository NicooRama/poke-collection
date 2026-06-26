import {Document, model, Schema} from 'mongoose';
import {TomyVariant} from "./tomyVariant.interface";

const TomyVariantSchema: Schema = new Schema(
    {
        region: {type: String, index: true},
        rawLabel: String,
        pokemonNumber: {type: Number, default: null},
        pokemonName: {type: String, default: null},
        matched: {type: Boolean, default: false},
        formType: {type: String, default: null},
        variantName: String,
        code: {type: String, default: null},
        sourceImageUrl: String,
        images: [String],
        createdAt: {type: Date, default: Date.now},
    }
);

// A figure is uniquely identified by its source image within a region.
TomyVariantSchema.index({region: 1, sourceImageUrl: 1}, {unique: true});

export const TomyVariantModel = model<TomyVariant & Document>('TomyVariant', TomyVariantSchema, 'tomyVariants');
