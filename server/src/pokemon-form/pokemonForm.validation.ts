import Joi from 'joi';
import { metadataSchema, timemstampSchema } from '@consus/node-core';

export const pokemonFormValidationSchema = Joi.object({
    id: Joi.number().required(),
    name: Joi.string().required(),
    image: Joi.object({
        normal: Joi.string().allow(null, ''),
        shiny: Joi.string().allow(null, ''),
    }),
    ...metadataSchema,
    ...timemstampSchema,
});
