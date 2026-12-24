import {Router} from "express";
import Joi from "joi";
import {validateBody} from "@consus/node-core";
import {validateToken} from "../../user/user.middleware";
import {validateTokenOrApiKey} from "../../apiKey/apiKey.middleware";
import {validateAdmin} from "../../user/roles/role.middlewares";
import {goCollectionController} from "./goCollection.controller";
import {goBackgroundAdminController, goBackgroundSchema} from "./goBackground.admin";

/* Mongo no acepta claves con `.` ni que empiecen con `$`: las casillas son
   letras, números, `_`, `-` y `:` (mega:CHARIZARD_MEGA_X, bg:special-ultra-wormhole:shiny). */
const slotUpdateSchema = Joi.object({
    slot: Joi.string().pattern(/^[A-Za-z0-9_\-:]+$/).max(160).required(),
    status: Joi.string().valid('owned', 'transfer', 'pending').required(),
});

export const goCollectionRouter = Router();

/* El catálogo es público: sin sesión se ve todo como "me falta". */
goCollectionRouter.get('/catalog', goCollectionController.catalog);

/* Lo que usa el MCP: además del token de Auth0 aceptan api key (`x-api-key`). */
goCollectionRouter.get('/hundos', [validateTokenOrApiKey], goCollectionController.hundoFamily);
/* Lo que usa golbat-webhook (api key) para la sombra de los spawns del mapa. */
goCollectionRouter.get('/family-status', [validateTokenOrApiKey], goCollectionController.familyStatus);
goCollectionRouter.patch('/states/:pokemonKey', [validateTokenOrApiKey, validateBody(slotUpdateSchema, 'required')], goCollectionController.updateSlot);

goCollectionRouter.use(validateToken);
goCollectionRouter.get('/states', goCollectionController.states);
goCollectionRouter.post('/sync', [validateAdmin], goCollectionController.sync);

/* Backoffice: fondos que Bulbapedia todavía no lista. */
goCollectionRouter.get('/backgrounds/manual', [validateAdmin], goBackgroundAdminController.list);
goCollectionRouter.post('/backgrounds/manual', [validateAdmin, validateBody(goBackgroundSchema)], goBackgroundAdminController.create);
goCollectionRouter.put('/backgrounds/manual/:key', [validateAdmin, validateBody(goBackgroundSchema)], goBackgroundAdminController.update);
goCollectionRouter.delete('/backgrounds/manual/:key', [validateAdmin], goBackgroundAdminController.remove);
