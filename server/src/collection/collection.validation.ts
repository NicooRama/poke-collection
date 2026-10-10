import Joi from "joi";
import {metadataSchema, timemstampSchema} from "@consus/node-core";

export const collectionValidationSchema = Joi.object({
    userId: Joi.string(),
    name: Joi.string().required(),
    description: Joi.string().allow(''),
    generation: Joi.number(),
    pokedexId: Joi.number().allow(null),
    pokemonIds: Joi.array().items(Joi.number()),
    type: Joi.string().valid('normal', 'dynamax', 'shadow', '', null),
    order: Joi.number(),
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

/**
 * El nuevo orden del listado: los ids del usuario, de la primera a la ultima.
 *
 * Se manda la lista entera y no {id, posicion} uno por uno: el orden es una
 * propiedad del conjunto, y mandarlo completo hace imposible que queden dos
 * colecciones en la misma posicion.
 */
export const collectionOrderValidationSchema = Joi.object({
    ids: Joi.array().items(Joi.string().required()).min(1).required(),
});
