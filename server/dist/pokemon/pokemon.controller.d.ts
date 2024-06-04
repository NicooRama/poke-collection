import { LoggedRequest, MongoRequest, UserRequest } from "@consus/node-core";
import { NextFunction, Response } from 'express';
export declare const pokemonController: {
    groupByEvolutionChain: (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction) => Promise<void>;
    getEvolutionChainIds: (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction) => Promise<void>;
    allByPokedex: (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction) => Promise<void>;
};
