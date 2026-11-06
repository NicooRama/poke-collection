import {Document, model, Schema} from 'mongoose';
import {Group} from "./group.interface";
import {GenerationSchema} from "../generations/generation.model";

export const ProviderSchema: Schema = new Schema(
    {
        name: String,
        options: [
            {
                pokemons: [{name: String},{image: String}],
                link: String,
                price: Number,
                country: String,
                favorite: Boolean,
            }
        ],
    }
)

const PokemonSchema: Schema = new Schema(
    {
        name: String,
        id: Number,
        generation: GenerationSchema,
        image: String,
        status: String,
        isOriginal: Boolean,
        isBootLeg: Boolean,
        isVintage: Boolean,
        withBox: Boolean,
        providers: [ProviderSchema],
        // Variant catalog data lives in `tomyVariants`; only the per-figure
        // status, keyed by the catalog entry id, is stored on the figure.
        variants: [{variantId: String, status: String}]
    }
)

export const GroupSchema: Schema = new Schema(
    {
        order: Number,
        userId: String,
        pokemons: [PokemonSchema],
        providers: [ProviderSchema]
    }
);


export const GroupModel = model<Group & Document>('Group', GroupSchema, 'groups');

