import {ApiController, apiLogging, LoggedRequest, MongoRequest, success, UserRequest} from "@consus/node-core";
import {userEventChecklistMessages} from "./userEventChecklist.messages";
import {logger} from "../../../core/logger";
import {UserEventChecklistModel} from "./userEventChecklist.model";
import {NextFunction, Response} from "express";

const logging = apiLogging(logger, 'UserEventChecklist');

/* La descripción se compara tal cual: escapada, ningún carácter se toma como regex. */
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const userEventChecklistController: any = {};

//if it doesn't exists, create it and return it
userEventChecklistController.find = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    logging.find.start(req);
    const userId = req.user._id;
    const {eventChecklist} = req.params;

    let userEventChecklist;
    try {
        userEventChecklist = await UserEventChecklistModel.findOne({userId, eventChecklist});
    } catch (error) {
        logging.find.error(req, error);
        throw error;
    }

    if (!userEventChecklist) {
        try {
            userEventChecklist = await UserEventChecklistModel.create({userId, eventChecklist, pokemons: []});
        } catch (error) {
            logging.find.error(req, error);
            throw error;
        }
    }

    res.json(userEventChecklist);
    logging.find.finish(req);
}

userEventChecklistController.upsertPokemonInChecklist = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    const userId = req.user._id;
    const { eventChecklist } = req.params;
    const pokemon = req.body;

    const $set = {};
    ['quantity', 'status', 'desiredQuantity'].forEach(property => {
        if (pokemon[property] !== undefined) {
            $set[`pokemons.$[elem].${property}`] = pokemon[property];
        }
    });

    try {
        // Actualizar el Pokémon si ya existe
        const updateResult = await UserEventChecklistModel.updateOne(
            {
                userId,
                eventChecklist,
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
            await UserEventChecklistModel.updateOne(
                {
                    userId,
                    eventChecklist,
                },
                {
                    $push: {
                        pokemons: pokemon,
                    },
                }
            );
        }

        res.json(success(userEventChecklistMessages.UPDATED_SUCCESSFULLY, eventChecklist));
    } catch (error) {
        console.error('Error upserting Pokémon:', error);
        throw error;
    }
}
