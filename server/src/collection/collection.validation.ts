import Joi from "joi";
import {metadataSchema, timemstampSchema} from "@consus/node-core";

export const collectionValidationSchema = Joi.object({
    userId: Joi.string(),
    name: Joi.string().required(),
    description: Joi.string().allow(''),
    generation: Joi.number(),
    pokedexId: Joi.number(),
    type: Joi.string().valid('normal', 'dynamax', 'shadow', '', null),
    pokemons: Joi.array(),
    variants: Joi.array().items(Joi.object({
        _id: Joi.string(),
        type: Joi.string().required(),
        name: Joi.string().required(),
        description: Joi.string().allow('')
    })),
    ...metadataSchema,
    ...timemstampSchema,
}).or('generation', 'pokedexId');
