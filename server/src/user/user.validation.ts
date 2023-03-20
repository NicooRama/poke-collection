import Joi from "joi";

export const instantiateValidationSchema = Joi.object({
    generation: Joi.number().required(),
});
