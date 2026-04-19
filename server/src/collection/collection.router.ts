import {Router} from "express";
import {parseQueryParams, validateBody, validateOwnership} from "@consus/node-core";
import {CollectionModel} from "./collection.model";
import {collectionValidationSchema} from "./collection.validation";
import {addUserIdToQuery, addUserToBody, validateToken} from "../user/user.middleware";
import {collectionController} from "./collection.controller";
import {
    pokemonFromCollectionValidationSchema,
    // validatePokemonOwnership
} from "./pokemon/pokemonFromCollection.validation";
import {pokemonFromCollectionController} from "./pokemon/pokemonFromCollection.controller";
import {addCollectionIdToQuery} from "./collection.middlewares";

export const collectionRouter = Router();

collectionRouter.use(validateToken);

collectionRouter.post('', [validateBody(collectionValidationSchema), addUserToBody], collectionController.create);
collectionRouter.get('', [parseQueryParams, addUserIdToQuery], collectionController.all);
collectionRouter.get('/:id', [parseQueryParams, addUserIdToQuery], collectionController.find);
collectionRouter.delete('/:id', [validateOwnership(CollectionModel)], collectionController.remove);

collectionRouter.patch('/:id', [validateBody(collectionValidationSchema), validateOwnership(CollectionModel), addUserToBody], collectionController.update);

collectionRouter.get('/:id/export', collectionController.exportCollection);
collectionRouter.get('/:id/pokemons', [parseQueryParams, addUserIdToQuery, addCollectionIdToQuery], pokemonFromCollectionController.all);

collectionRouter.patch('/:collectionId/pokemons/:id', [
    validateBody(pokemonFromCollectionValidationSchema),
    // validatePokemonOwnership,
    addUserToBody
], collectionController.updatePokemon);
