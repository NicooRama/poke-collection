import Joi from "joi";
import {Group} from "./group.interface";
import {checkExists} from "@consus/node-core";
import {GroupModel} from "./group.model";
import {metadataSchema, timemstampSchema} from "@consus/node-core";

export const groupValidationSchema = Joi.object({
    pokemons: Joi.array().items(Joi.object({
        _id: Joi.string(),
        name: Joi.string(),
        image: Joi.string(),
        status: Joi.string().valid('owned', 'shipped', 'pending'),
        providers: Joi.array(),
    })),
    providers: Joi.array(),
    ...metadataSchema,
    ...timemstampSchema,
});
