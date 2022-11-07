import Joi from "joi";
import {metadataSchema, timemstampSchema} from "@consus/node-core";

export const groupValidationSchema = Joi.object({
    pokemons: Joi.array().items(Joi.object({
        _id: Joi.string(),
        name: Joi.string(),
        image: Joi.string(),
        isBootLeg: Joi.boolean(),
        isOriginal: Joi.boolean(),
        isVintage: Joi.boolean(),
        withBox: Joi.boolean(),
        status: Joi.string().valid('owned', 'shipped', 'pending'),
        providers: Joi.array(),
    })),
    providers: Joi.array(),
    ...metadataSchema,
    ...timemstampSchema,
});
