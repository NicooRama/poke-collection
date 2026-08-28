import {Router} from "express";
import {gameController} from "./game.controller";
import {validateTokenOrApiKey} from "../apiKey/apiKey.middleware";

export const gameRouter = Router();

// El catalogo de juegos no depende del usuario, igual que /pokeballs.
gameRouter.get('', [], gameController.all);

// El pokedex trae el progreso del usuario, asi que necesita identidad.
// Acepta api key para que el MCP pueda consultarlo tambien.
gameRouter.get('/:version/pokedex', [validateTokenOrApiKey], gameController.pokedex);
gameRouter.patch('/:version/pokedex/:pokemonId', [validateTokenOrApiKey], gameController.updateProgress);
