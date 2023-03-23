import Joi from "joi";
import {metadataSchema, timemstampSchema} from "@consus/node-core";

export const generationValidationSchema = Joi.object({
    number: Joi.number(),
    firstPokemon: Joi.number(),
    lastPokemon: Joi.number(),
    lastEvolutionChain: Joi.number(),
    ...metadataSchema,
    ...timemstampSchema,
});
