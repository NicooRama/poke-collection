import Joi from 'joi';

export const apiKeyValidationSchema = Joi.object({
    name: Joi.string().min(1).max(60).required(),
});
