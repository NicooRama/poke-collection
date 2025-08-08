import Joi from "joi";
import { checkExists } from "@consus/node-core";
import { DynamaxPokemonModel } from "./dynamaxPokemon.model";

export const checkDynamaxPokemonExists = checkExists(DynamaxPokemonModel, "id");

export const dynamaxPokemonValidationSchema = Joi.object({
    id: Joi.number().required(),
    number: Joi.number().required(),
    name: Joi.string().required(),
    region: Joi.string().required(),
    type: Joi.string().valid('dynamax', 'gigantamax').required(),
}); 