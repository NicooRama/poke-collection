import Joi from "joi";
import {metadataSchema, timemstampSchema} from "@consus/node-core";
import {generationValidationSchema} from "../generations/generation.validation";

export const pokemonValidationSchema = Joi.object({
    userId: Joi.string(),
    _id: Joi.string(),
    name: Joi.string(),
    id: Joi.number(),
    image: Joi.string(),
    isBootLeg: Joi.boolean(),
    isOriginal: Joi.boolean(),
    isVintage: Joi.boolean(),
    withBox: Joi.boolean(),
    status: Joi.string().valid('owned', 'shipped', 'pending'),
    generation: generationValidationSchema,
    providers: Joi.array(),
    ...metadataSchema,
    ...timemstampSchema,
});

export const groupValidationSchema = Joi.object({
    userId: Joi.string(),
    pokemons: Joi.array().items(pokemonValidationSchema),
    providers: Joi.array(),
    ...metadataSchema,
    ...timemstampSchema,
});
