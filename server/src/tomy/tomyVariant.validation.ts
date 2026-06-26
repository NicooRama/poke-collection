import Joi from "joi";

export const TOMY_REGIONS = ['kanto', 'johto', 'hoenn', 'sinnoh', 'unova', 'kalos', 'alola'];
export const TOMY_FORM_TYPES = ['mega', 'gigantamax', 'dynamax', 'alola', 'galar', 'hisui', 'paldea'];

export const tomyVariantValidationSchema = Joi.object({
    // Server-managed fields are accepted (the client echoes them back) but
    // stripped before persistence in tomyVariant.middleware.
    _id: Joi.string(),
    __v: Joi.number(),
    createdAt: Joi.date(),
    region: Joi.string().valid(...TOMY_REGIONS).allow('', null),
    rawLabel: Joi.string().allow('', null),
    pokemonNumber: Joi.number().allow(null),
    pokemonName: Joi.string().allow('', null),
    matched: Joi.boolean(),
    formType: Joi.string().valid(...TOMY_FORM_TYPES).allow(null, ''),
    variantName: Joi.string().allow('').required(),
    code: Joi.string().allow('', null),
    sourceImageUrl: Joi.string().allow('', null),
    // Images can arrive as already-stored URL strings or as {url, file} objects
    // from the form's file pickers; both are normalized to URL strings on save.
    images: Joi.array().items(Joi.alternatives().try(
        Joi.string().allow('', null),
        Joi.object({
            url: Joi.string().allow('', null),
            file: Joi.string().allow('', null),
        }),
    )),
});
