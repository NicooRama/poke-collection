"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.pokemonFromCollectionValidationSchema = void 0;
const joi_1 = __importDefault(require("joi"));
const node_core_1 = require("@consus/node-core");
exports.pokemonFromCollectionValidationSchema = joi_1.default.object({
    id: joi_1.default.number().required(),
    collectionId: joi_1.default.string().required(),
    userId: joi_1.default.string(),
    region: joi_1.default.string().required(),
    variant: joi_1.default.string().required(),
    variants: joi_1.default.any(),
    quantity: joi_1.default.number().required(),
    observations: joi_1.default.array().items(joi_1.default.string().allow('')),
    status: joi_1.default.string(),
    ...node_core_1.metadataSchema,
    ...node_core_1.timemstampSchema,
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
//# sourceMappingURL=pokemonFromCollection.validation.js.map