import {Response, NextFunction} from "express";
import {ApiError, LoggedRequest, UserRequest} from "@consus/node-core";

type Req = UserRequest & LoggedRequest;
import {logger} from "../../core/logger";
import {GoBackgroundModel, GoCollectionStateModel, GoCostumeModel, GoPokemonModel} from "./goCollection.model";
import {lastGoCatalogSync, syncGoCatalog} from "./goCatalog.sync";

const CATALOG_FIELDS = '-_id -__v -active -syncedAt';

/**
 * Todo el catálogo activo de una vez: son ~1450 pokémon, 330 disfraces y 80
 * fondos (unos 150 KB comprimidos). El cliente filtra, busca y cuenta en
 * memoria, sin ida y vuelta por cada cambio de vista.
 */
const catalog = async (req: Req, res: Response, next: NextFunction) => {
    try {
        const [pokemons, costumes, backgrounds, lastSync] = await Promise.all([
            GoPokemonModel.find({active: true}).select(CATALOG_FIELDS).sort({order: 1}).lean(),
            GoCostumeModel.find({active: true}).select(CATALOG_FIELDS).sort({dexNr: 1, order: 1}).lean(),
            GoBackgroundModel.find({active: true}).select(`${CATALOG_FIELDS} -sourceImage -imageStored`).sort({kind: 1, order: 1}).lean(),
            lastGoCatalogSync(),
        ]);
        res.json({
            pokemons,
            costumes,
            backgrounds,
            lastSync: lastSync ? {status: lastSync.status, startedAt: lastSync.startedAt, finishedAt: lastSync.finishedAt, counts: lastSync.counts, warnings: lastSync.warnings?.length || 0, error: lastSync.error} : null,
        });
    } catch (error) {
        logger.error('Error loading go catalog', {req, error});
        next(error);
    }
};

/** Los estados del usuario: solo los pokémon que tienen algo marcado. */
const states = async (req: Req, res: Response, next: NextFunction) => {
    try {
        const found = await GoCollectionStateModel.find({userId: req.user._id}).select('-_id pokemonKey slots').lean();
        res.json(found);
    } catch (error) {
        logger.error('Error loading go collection states', {req, error});
        next(error);
    }
};

/** Una casilla válida para ese pokémon, según el catálogo. */
const isValidSlot = async (pokemon: any, slot: string): Promise<boolean> => {
    const [type, value, shiny] = slot.split(':');
    switch (type) {
        case 'normal': case 'shiny': case 'hundo': case 'xxl': case 'xxs':
            return !value;
        case 'lucky':
            return !value && pokemon.lucky;
        case 'gmax':
            return (!value || value === 'shiny') && !!pokemon.gmax;
        case 'dynamax':
            return (!value || value === 'shiny') && pokemon.dynamax;
        case 'shadow': case 'purified':
            return (!value || value === 'shiny') && pokemon.shadow;
        case 'mega':
            return (!shiny || shiny === 'shiny') && pokemon.megas.some((mega: any) => mega.key === value);
        case 'costume':
            return (!shiny || shiny === 'shiny') && !!(await GoCostumeModel.exists({key: `${pokemon.key}:${value}`}));
        case 'bg': {
            if (shiny && shiny !== 'shiny') return false;
            const background = await GoBackgroundModel.findOne({key: value}, {eligible: 1}).lean();
            /* Macho y hembra comparten fondos (igual que en `buildCatalogIndex` del
               cliente): Bulbapedia casi siempre lista solo la especie. */
            const keys = pokemon.key.endsWith('_FEMALE')
                ? [pokemon.key, pokemon.key.replace(/_FEMALE$/, '')]
                : [pokemon.key, `${pokemon.key}_FEMALE`];
            const eligible = background?.eligible.filter((item: any) => keys.includes(item.pokemonKey)) || [];
            return eligible.length > 0 && (!shiny || eligible.some((item: any) => item.shiny));
        }
        default:
            return false;
    }
};

/** Marca una casilla: `owned`, `transfer` (en camino) o `pending` (la borra). */
const updateSlot = async (req: Req, res: Response, next: NextFunction) => {
    const {pokemonKey} = req.params;
    const {slot, status} = req.body;
    try {
        const pokemon = await GoPokemonModel.findOne({key: pokemonKey}).lean();
        if (!pokemon) return next(new ApiError(404, 'Pokémon no encontrado en el catálogo de GO', 'Not Found'));
        if (!(await isValidSlot(pokemon, slot))) return next(new ApiError(400, `La casilla ${slot} no existe para ${pokemon.name}`, 'Bad Request'));

        const field = `slots.${slot}`;
        const update = status === 'pending' ? {$unset: {[field]: ''}} : {$set: {[field]: status}};
        const state = await GoCollectionStateModel.findOneAndUpdate(
            {userId: req.user._id, pokemonKey},
            {...update, $setOnInsert: {userId: req.user._id, pokemonKey}},
            {upsert: true, new: true, projection: {_id: 0, pokemonKey: 1, slots: 1}},
        ).lean();
        res.json(state);
    } catch (error) {
        logger.error('Error updating go collection slot', {req, error});
        next(error);
    }
};

/** Corre la sincronización en segundo plano: tarda de uno a varios minutos. */
const sync = async (req: Req, res: Response) => {
    syncGoCatalog('manual').catch(error => logger.error('Manual go catalog sync failed', {req, error}));
    res.status(202).json({started: true});
};

export const goCollectionController = {catalog, states, updateSlot, sync};
