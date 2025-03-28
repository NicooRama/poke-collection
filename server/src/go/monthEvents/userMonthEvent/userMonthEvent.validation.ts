import Joi from 'joi';
import {Status} from "../../../group/group.interface";

const userEventPokemonSchema = Joi.object({
    name: Joi.string().required(),
    form: Joi.string().allow(''),
    desiredQuantity: Joi.number().required().min(0),
    quantity: Joi.number().required().min(0),
    status: Joi.string().valid(...Object.values(Status)).required()
});

export const createUserMonthEventSchema = Joi.object({
    userId: Joi.string().required(),
    monthEventId: Joi.string().required(),
    pokemons: Joi.array().items(userEventPokemonSchema)
});

export const updateUserMonthEventSchema = Joi.object({
    pokemons: Joi.array().items(userEventPokemonSchema)
}); 