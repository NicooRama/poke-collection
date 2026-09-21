import {ApiController, ApiError, apiLogging, LoggedRequest, MongoRequest, success, UserRequest} from "@consus/node-core";
import {CollectionModel} from "./collection.model";
import {collectionMessages} from "./collection.messages";
import {logger} from "../core/logger";
import {NextFunction, Response} from "express";
import {PokemonFromCollection} from "./collection.interface";
import {PokemonFromCollectionModel} from "./pokemon/pokemonFromCollection.model";
import {pokemonFromCollectionMessages} from "./pokemon/pokemonFromCollection.messages";
import {buildCollectionExport} from "./collection.export.service";
import {formatAsCsv, formatAsGsheet, formatAsXlsx} from "./collection.export.formatter";
import {PokemonService} from "../pokemon/pokemon.service";
import {CollectionPokemonStatusService} from "./collection.pokemonStatus.service";

export const collectionController: any = ApiController(CollectionModel, {
    created: collectionMessages.SAVE_SUCCESSFULLY,
    updated: collectionMessages.UPDATED_SUCCESSFULLY,
    removed: collectionMessages.REMOVED_SUCCESSFULLY,
    notFound: collectionMessages.NOT_FOUND,
}, apiLogging(logger, 'Collection'));

const pokemonFromCollectionLogging = apiLogging(logger, 'PokemonFromCollection');

collectionController.updatePokemon = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    const {collectionId, id: pokemonId} = req.params;
    const {
        region,
        variant,
        variants = {},
        quantity,
        observations,
        status,
        gender,
        form,
        isFromGo,
        alpha,
    } = req.body as PokemonFromCollection;

    pokemonFromCollectionLogging.create.start(req);

    const userId = req.user._id;

    const query = {
        collectionId,
        id: pokemonId,
        userId,
        region,
        variant,
        gender,
        form
    }

    const update = {
        $set: {
            ...query,
            variants,
            quantity,
            observations,
            status,
            gender,
            form,
            isFromGo,
            alpha,
        }
    }

    const updatedPokemon = await PokemonFromCollectionModel.findOneAndUpdate(query, update, {
        new: true,
        upsert: true,
    }).lean();

    res.json(success(pokemonFromCollectionMessages.UPDATED_SUCCESSFULLY, updatedPokemon));
}

collectionController.exportCollection = async (req: LoggedRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    const { id: collectionId } = req.params;
    const format = (req.query.format as string) || 'json';
    const userId = req.user._id;

    const data = await buildCollectionExport(collectionId, String(userId));

    if (!data) {
        res.status(404).json({ message: collectionMessages.NOT_FOUND });
        return;
    }

    const safeName = (data.collection as any).name?.replace(/[^a-z0-9_\-]/gi, '_') || collectionId;

    if (format === 'csv') {
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="${safeName}.csv"`);
        res.send(formatAsCsv(data));
        return;
    }

    if (format === 'xlsx') {
        const buffer = await formatAsXlsx(data);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="${safeName}.xlsx"`);
        res.send(buffer);
        return;
    }

    if (format === 'gsheet') {
        const buffer = await formatAsGsheet(data);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="${safeName}.xlsx"`);
        res.send(buffer);
        return;
    }

    console.log(data.pokemonPokeballs)

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}.json"`);
    res.send(JSON.stringify(data, null, 2));
}


const evolutionLineLogging = apiLogging(logger, 'Collection evolution line');

/**
 * Linea evolutiva de un pokemon dentro de una coleccion, con el estado de cada
 * miembro. Lo consume el MCP: la coleccion se resuelve contra el userId del
 * request (JWT o api key), asi que nunca se puede leer la de otro usuario.
 */
collectionController.evolutionLine = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    evolutionLineLogging.all.start(req);

    const {id: collectionId} = req.params;
    const name = req.query.name as string;
    const userId = req.user._id;

    if (!name) {
        return next(new ApiError(400, collectionMessages.NAME_REQUIRED, "Bad Request"));
    }

    let collection;
    try {
        collection = await CollectionModel.findOne({_id: collectionId, userId}).lean();
    } catch (e) {
        evolutionLineLogging.all.error(req, e);
        return next(e);
    }

    if (!collection) {
        return next(new ApiError(404, collectionMessages.NOT_FOUND, "Not Found"));
    }

    let result;
    try {
        result = await PokemonService.evolutionLineInCollection(userId, collectionId, name);
    } catch (e) {
        evolutionLineLogging.all.error(req, e);
        return next(e);
    }

    // Exponemos las variantes que declara la coleccion junto al resultado: sin
    // eso, el consumidor solo ve las que tienen estado guardado y no puede
    // distinguir "no la tiene todavia" de "esta coleccion no trackea eso".
    res.json({
        collection: {
            _id: collection._id,
            name: collection.name,
            type: (collection as any).type,
            variants: ((collection as any).variants || []).map((variant: any) => ({
                type: variant.type,
                name: variant.name,
            })),
        },
        evolutionChainId: result?.evolutionChainId ?? null,
        pokemons: result?.pokemons ?? [],
    });
    evolutionLineLogging.all.finish(req);
}
const pokemonStatusLogging = apiLogging(logger, 'Collection pokemon status');

/**
 * El estado de UN pokémon en TODAS las colecciones del usuario.
 *
 * Lo consume la pantalla de detalle de Pokemon Overview. Se resuelve contra el
 * userId del request, así que nunca se ve la colección de otro.
 */
collectionController.pokemonStatus = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    pokemonStatusLogging.all.start(req);

    const pokemonId = Number(req.params.pokemonId);
    const userId = req.user._id;

    if (!pokemonId || isNaN(pokemonId)) {
        return next(new ApiError(400, collectionMessages.NOT_FOUND, "Bad Request"));
    }

    let result;
    try {
        result = await CollectionPokemonStatusService.getPokemonStatusByCollection(userId, pokemonId);
    } catch (e) {
        pokemonStatusLogging.all.error(req, e);
        return next(e);
    }

    res.json(result);
    pokemonStatusLogging.all.finish(req);
}
const reorderLogging = apiLogging(logger, 'Collection reorder');

/**
 * Reacomoda el listado de colecciones del usuario.
 *
 * Recibe los ids en el orden nuevo y guarda la posicion de cada uno. El filtro
 * por userId va en el update, no en una validacion previa: un id de otro usuario
 * simplemente no matchea y no se toca nada.
 */
collectionController.reorder = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    reorderLogging.all.start(req);

    const userId = req.user._id;
    const {ids} = req.body as {ids: string[]};

    try {
        await CollectionModel.bulkWrite(ids.map((id, index) => ({
            updateOne: {
                filter: {_id: id, userId},
                update: {$set: {order: index}},
            },
        })));
    } catch (e) {
        reorderLogging.all.error(req, e);
        return next(e);
    }

    res.json(success(collectionMessages.UPDATED_SUCCESSFULLY, {ids}));
    reorderLogging.all.finish(req);
}

/**
 * La posicion de una coleccion nueva: al final del listado.
 *
 * Sin esto quedaria sin `order` y el sort la mandaria al PRINCIPIO, porque en
 * mongo los documentos sin el campo ordenan antes que los que lo tienen.
 */
export const addNextOrderToBody = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        req.body.order = await CollectionModel.countDocuments({userId: req.user._id});
    } catch (e) {
        return next(e);
    }
    next();
}
