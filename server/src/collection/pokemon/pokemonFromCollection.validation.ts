import Joi from "joi";
import {metadataSchema, timemstampSchema} from "@consus/node-core";

export const pokemonFromCollectionValidationSchema = Joi.object({
    id: Joi.number().required(),
    collectionId: Joi.string().required(),
    userId: Joi.string(),
    region: Joi.string().required(),
    variant: Joi.string().required(),
    variants: Joi.any(),
    quantity: Joi.number().required(),
    observations: Joi.array().items(Joi.string().allow('')),
    status: Joi.string(),
    gender: Joi.string(),
    form: Joi.string().allow('', null),
    isFromGo: Joi.boolean(),
    alpha: Joi.boolean(),
    ...metadataSchema,
    ...timemstampSchema,
});

// export const validatePokemonOwnership = async (req: UserRequest, res: Response, next: NextFunction): Promise<void> => {
//     const userId = req.user._id;
//     const collectionId = req.params.collectionId;
//     const id = req.params.id;
//     let result;
//     try {
//         result = await PokemonFromCollectionModel.exists({
//             id,
//             userId,
//             collectionId
//         });
//     } catch (e) {
//         return next(e);
//     }
//     if(result){
//         return next();
//     }
//     return next(new ApiError(constants.HTTP_STATUS_UNAUTHORIZED, 'Unauthorized', 'You don\'t have the ownership of the element'));
// };
