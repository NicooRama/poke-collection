import Joi from "joi";
import { bodyError, Invalid } from "@consus/node-core";
import { NextFunction, Request, Response } from "express";
import { ShadowPokemonModel } from "./shadowPokemon.model";

export const shadowPokemonValidationSchema = Joi.object({
    id: Joi.number().required(),
    number: Joi.number().required(),
    name: Joi.string().required(),
    region: Joi.string().required(),
});

// A shadow record is unique by {id, region} (see ShadowPokemonService.save).
// Note: `id` is stored as a String in the schema, so we match on String(id) exactly
// instead of the node-core regex-based checkExists, which crashes on numeric values.
export const checkShadowPokemonExists = async (req: Request, res: Response, next: NextFunction) => {
    const { id, region } = req.body;
    const query: any = { id: String(id), region };
    if (req.params && req.params.id) {
        query._id = { $ne: req.params.id };
    }
    try {
        const exists = await ShadowPokemonModel.exists(query);
        if (exists) {
            return next(bodyError(new Invalid('id', 'is already in use')));
        }
        return next();
    } catch (e) {
        return next(e);
    }
};
