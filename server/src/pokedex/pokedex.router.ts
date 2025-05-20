import { Router } from 'express';
import { pokedexController } from './pokedex.controller';

export const pokedexRouter = Router();

// Get all pokedexes from PokeAPI
pokedexRouter.get('/', pokedexController.getAllPokedexes);

// Get pokedex by ID
pokedexRouter.get('/:id', pokedexController.getPokedexById);
pokedexRouter.get('/:id/evolution-conditions', pokedexController.getEvolutionConditions);

// Get pokedex by name
// pokedexRouter.get('/name/:name', pokedexController.getPokedexByName); 