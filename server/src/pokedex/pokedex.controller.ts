import { NextFunction, Response } from 'express';
import { LoggedRequest, MongoRequest } from '@consus/node-core';
import { apiLogging } from '@consus/node-core';
import { logger } from '../core/logger';
import { PokedexService } from './pokedex.service';
import { EnhancedPokedexDetailResponse } from './pokedex.interface';

const loggingPokedex = apiLogging(logger, 'Pokedex');

/**
 * Get all pokedexes from PokeAPI
 */
const getAllPokedexes = async (req: LoggedRequest & MongoRequest, res: Response, next: NextFunction): Promise<void> => {
  loggingPokedex.all.start(req);
  
  try {
    const pokedexes = await PokedexService.getAllPokedexes();
    res.json(pokedexes);
    loggingPokedex.all.finish(req);
  } catch (error) {
    loggingPokedex.all.error(req, error);
    return next(error);
  }
};

/**
 * Get pokedex by ID
 */
const getPokedexById = async (req: LoggedRequest & MongoRequest, res: Response, next: NextFunction): Promise<void> => {
  loggingPokedex.find.start(req);
  const { id } = req.params;
  
  try {
    const pokedex: EnhancedPokedexDetailResponse = await PokedexService.getPokedexById(Number(id));
    res.json(pokedex);
    loggingPokedex.find.finish(req);
  } catch (error) {
    loggingPokedex.find.error(req, error);
    return next(error);
  }
};

/**
 * Get pokedex by name
 */
const getPokedexByName = async (req: LoggedRequest & MongoRequest, res: Response, next: NextFunction): Promise<void> => {
  loggingPokedex.find.start(req);
  const { name } = req.params;
  
  try {
    const pokedex: EnhancedPokedexDetailResponse = await PokedexService.getPokedexByName(name);
    res.json(pokedex);
    loggingPokedex.find.finish(req);
  } catch (error) {
    loggingPokedex.find.error(req, error);
    return next(error);
  }
};

export const pokedexController = {
  getAllPokedexes,
  getPokedexById,
  getPokedexByName
}; 