import Joi from "joi";

export const userFilterValidationSchema = (isCreation: boolean) => {
    return Joi.object({
        filter: Joi.string().required(),
        name: Joi.string().trim().allow("").max(NAME_MAX_LENGTH),
    });
}

export const NAME_MAX_LENGTH = 60;

/** Renombrar: solo el nombre; vacío lo borra. */
export const userFilterRenameValidationSchema = Joi.object({
    name: Joi.string().trim().allow("").max(NAME_MAX_LENGTH).required(),
});
