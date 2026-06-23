import {Document, model, Schema} from 'mongoose';
import {Group} from "./group.interface";
import {GenerationSchema} from "../generations/generation.model";

const ProviderSchema: Schema = new Schema(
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
        variants: [{name: String, images: [String], code: String, status: String}]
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

