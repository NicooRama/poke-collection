import {Router} from "express";
import {parseQueryParams, validateBody, validateOwnership} from "@consus/node-core";
import {CollectionModel} from "./collection.model";
import {collectionOrderValidationSchema, collectionValidationSchema} from "./collection.validation";
import {addUserIdToQuery, addUserToBody, validateToken} from "../user/user.middleware";
import {validateTokenOrApiKey} from "../apiKey/apiKey.middleware";
import {addNextOrderToBody, collectionController} from "./collection.controller";
import {
    pokemonFromCollectionValidationSchema,
    // validatePokemonOwnership
} from "./pokemon/pokemonFromCollection.validation";
import {pokemonFromCollectionController} from "./pokemon/pokemonFromCollection.controller";
import {addCollectionIdToQuery} from "./collection.middlewares";

export const collectionRouter = Router();

// Lecturas: aceptan JWT (front) o api key (MCP). En los dos casos `req.user`
// queda seteado y las queries se filtran por userId, asi que una api key solo
// ve las colecciones de su dueno.
collectionRouter.get('', [validateTokenOrApiKey, parseQueryParams, addUserIdToQuery], collectionController.all);
collectionRouter.get('/:id', [validateTokenOrApiKey, parseQueryParams, addUserIdToQuery], collectionController.find);
collectionRouter.get('/:id/evolution-line', [validateTokenOrApiKey], collectionController.evolutionLine);
collectionRouter.get('/:id/pokemons', [validateTokenOrApiKey, parseQueryParams, addUserIdToQuery, addCollectionIdToQuery], pokemonFromCollectionController.all);

// Al reves que el resto: arranca de un pokemon y devuelve como viene en cada
// coleccion del usuario. Lo consume el detalle de Pokemon Overview.
collectionRouter.get('/pokemon-status/:pokemonId', [validateTokenOrApiKey], collectionController.pokemonStatus);

// De aca para abajo, solo JWT: una api key no puede escribir ni exportar.
collectionRouter.use(validateToken);

// Va ANTES que `/:id`: si no, express toma 'order' como el id de una coleccion.
collectionRouter.patch('/order', [validateBody(collectionOrderValidationSchema)], collectionController.reorder);

collectionRouter.post('', [validateBody(collectionValidationSchema), addUserToBody, addNextOrderToBody], collectionController.create);
collectionRouter.delete('/:id', [validateOwnership(CollectionModel)], collectionController.remove);

collectionRouter.patch('/:id', [validateBody(collectionValidationSchema), validateOwnership(CollectionModel), addUserToBody], collectionController.update);

collectionRouter.get('/:id/export', collectionController.exportCollection);

collectionRouter.patch('/:collectionId/pokemons/:id', [
    validateBody(pokemonFromCollectionValidationSchema),
    // validatePokemonOwnership,
    addUserToBody
], collectionController.updatePokemon);
