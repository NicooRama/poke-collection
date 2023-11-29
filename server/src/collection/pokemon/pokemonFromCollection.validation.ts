import Joi from "joi";
import {metadataSchema, timemstampSchema} from "@consus/node-core";
import {UserRequest} from "@consus/node-core/src/user/user.interface";
import {NextFunction, Response} from "express";
import {Types} from "mongoose";
import {ApiError} from "@consus/node-core";
import {constants} from "http2";
import {PokemonFromCollectionModel} from "./pokemonFromCollection.model";

export const pokemonFromCollectionValidationSchema = Joi.object({
    id: Joi.number().required(),
    collectionId: Joi.string().required(),
    userId: Joi.string(),
    region: Joi.string().required(),
    variant: Joi.string().required(),
    quantity: Joi.number().required(),
    observations: Joi.array().items(Joi.string().allow('')),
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
