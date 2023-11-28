import {Router} from "express";
import {parseQueryParams, validateBody, validateOwnership} from "@consus/node-core";
import {CollectionModel} from "./collection.model";
import {collectionValidationSchema} from "./collection.validation";
import {addUserIdToQuery, addUserToBody, validateToken} from "../user/user.middleware";
import {collectionController} from "./collection.controller";
import {pokemonFromCollectionValidationSchema} from "./pokemon/pokemonFromCollection.validation";
import {PokemonFromCollectionModel} from "./pokemon/pokemonFromCollection.model";

export const collectionRouter = Router();

collectionRouter.use(validateToken);

collectionRouter.post('', [validateBody(collectionValidationSchema), addUserToBody], collectionController.create);
collectionRouter.get('', [parseQueryParams, addUserIdToQuery], collectionController.all);
collectionRouter.get('/:id', [parseQueryParams, addUserIdToQuery], collectionController.find);
collectionRouter.delete('/:id', [validateOwnership(CollectionModel)], collectionController.remove);

collectionRouter.patch('/:id', [validateBody(collectionValidationSchema), validateOwnership(CollectionModel), addUserToBody], collectionController.update);

collectionRouter.patch('/:collectionId/pokemons/:id', [
    validateBody(pokemonFromCollectionValidationSchema),
    validateOwnership(PokemonFromCollectionModel),
    addUserToBody
], collectionController.updatePokemon);
