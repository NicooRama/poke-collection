import {Router} from "express";
import {gameController} from "./game.controller";
import {optionalTokenOrApiKey, validateTokenOrApiKey} from "../apiKey/apiKey.middleware";

export const gameRouter = Router();

// El catalogo de juegos no depende del usuario, igual que /pokeballs.
gameRouter.get('', [], gameController.all);

// La comparacion entre juegos tampoco depende del usuario.
gameRouter.get('/compare', [], gameController.compare);

// El pokedex es publico: sin sesion se devuelve el listado sin progreso, con
// sesion se le mezcla el del usuario. Acepta api key para que el MCP pueda
// consultarlo tambien.
gameRouter.get('/:version/pokedex', [optionalTokenOrApiKey], gameController.pokedex);

// Marcar progreso, en cambio, siempre necesita identidad.
gameRouter.patch('/:version/pokedex/:pokemonId', [validateTokenOrApiKey], gameController.updateProgress);
