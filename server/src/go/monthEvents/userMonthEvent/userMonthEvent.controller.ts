import {ApiController, apiLogging, LoggedRequest, MongoRequest, success, UserRequest} from "@consus/node-core";
import {logger} from "../../../core/logger";
import {NextFunction, Response} from "express";
import { UserMonthEventModel } from "./userMonthEvent.model";
import { userMonthEventMessages } from "./userMonthEvent.messages";

const logging = apiLogging(logger, 'UserEventChecklist');

/* La descripción se compara tal cual: escapada, ningún carácter se toma como regex. */
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const userMonthEventController: any = {};

//if it doesn't exists, create it and return it
userMonthEventController.find = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    logging.find.start(req);
    const userId = req.user._id;
    const {monthEventId} = req.params;

    let userMonthEvent;
    try {
        userMonthEvent = await UserMonthEventModel.findOne({userId, monthEventId});
    } catch (error) {
        logging.find.error(req, error);
        throw error;
    }

    if (!userMonthEvent) {
        try {
            userMonthEvent = await UserMonthEventModel.create({userId, monthEventId, pokemons: []});
        } catch (error) {
            logging.find.error(req, error);
            throw error;
        }
    }

    res.json(userMonthEvent);
    logging.find.finish(req);
}

userMonthEventController.upsertPokemonInChecklist = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    const userId = req.user._id;
    const { monthEventId } = req.params;
    const pokemon = req.body;

    const $set = {};
    ['quantity', 'status', 'desiredQuantity'].forEach(property => {
        if (pokemon[property] !== undefined) {
            $set[`pokemons.$[elem].${property}`] = pokemon[property];
        }
    });

    try {
        // Actualizar el Pokémon si ya existe
        const updateResult = await UserMonthEventModel.updateOne(
            {
                userId,
                monthEventId,
            },
            {
                $set,
            },
            {
                arrayFilters: [{ 'elem.id': pokemon.id, 'elem.description': { $regex: new RegExp(`^${escapeRegExp(pokemon.description)}$`, 'i') } }]
            }
        );

        if (updateResult.modifiedCount === 0) {
            // Si no se encontró, insertar el nuevo Pokémon
            await UserMonthEventModel.updateOne(
                {
                    userId,
                    monthEventId,
                },
                {
                    $push: {
                        pokemons: pokemon,
                    },
                }
            );
        }

        res.json(success(userMonthEventMessages.UPDATED_SUCCESSFULLY, monthEventId));
    } catch (error) {
        console.error('Error upserting Pokémon:', error);
        throw error;
    }
}
