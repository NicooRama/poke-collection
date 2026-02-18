import Joi from "joi";

export const userFilterValidationSchema = (isCreation: boolean) => {
    return Joi.object({
        filter: Joi.string().required(),
    });
}
