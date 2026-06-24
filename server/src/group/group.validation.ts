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
    variants: Joi.array().items(Joi.object({
        name: Joi.string().allow(''),
        images: Joi.array().items(Joi.alternatives().try(
            Joi.string().allow(''),
            Joi.object({
                url: Joi.string().allow('', null),
                file: Joi.string().allow('', null),
            }),
        )),
        code: Joi.string().allow('', null),
        status: Joi.string().valid(...Object.values(Status)),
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
