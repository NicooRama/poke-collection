import Joi from "joi";
import { checkExists } from "@consus/node-core";
import { ShadowPokemonModel } from "./shadowPokemon.model";

export const checkShadowPokemonExists = checkExists(ShadowPokemonModel, "id");

export const shadowPokemonValidationSchema = Joi.object({
    id: Joi.number().required(),
    number: Joi.number().required(),
    name: Joi.string().required(),
    region: Joi.string().required(),
});
