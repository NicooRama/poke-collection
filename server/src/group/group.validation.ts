import Joi from "joi";
import {metadataSchema, timemstampSchema} from "@consus/node-core";
import {generationValidationSchema} from "../generations/generation.validation";
import {Status} from "./group.interface";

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
    status: Joi.string().valid(...Object.values(Status)),
    generation: generationValidationSchema,
    providers: Joi.array(),
    // Variant catalog data comes from `tomyVariants`; only {variantId, status}
    // is persisted. The hydrated catalog fields the client echoes back are
    // tolerated here but stripped before saving (see group.middleware).
    variants: Joi.array().items(Joi.object({
        variantId: Joi.string().allow('', null),
        status: Joi.string().valid(...Object.values(Status)),
        name: Joi.string().allow('', null),
        images: Joi.array().items(Joi.string().allow('', null)),
        code: Joi.string().allow('', null),
        _id: Joi.string(),
    })),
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
