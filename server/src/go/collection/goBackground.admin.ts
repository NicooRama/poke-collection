import {NextFunction, Response} from "express";
import Joi from "joi";
import {ApiError, LoggedRequest, UserRequest} from "@consus/node-core";
import {logger} from "../../core/logger";
import {storageService} from "../../shared/storage.service";
import {GoBackgroundModel, GoPokemonModel} from "./goCollection.model";
import {detectBottomBand} from "./goBackground.image";

type Req = UserRequest & LoggedRequest;

/**
 * Fondos cargados a mano desde el backoffice, para los que Bulbapedia todavía
 * no lista. Viven en la misma colección que los sincronizados con
 * `manual: true` y una key `custom-…`, así la sincronización de los lunes no
 * los desactiva ni los pisa (ver `upsertAll` en goCatalog.sync.ts).
 */

const CUSTOM_PREFIX = 'custom-';
/** Después de los de Bulbapedia, que usan el orden de la tabla. */
const MANUAL_ORDER = 10000;

const eligibleSchema = Joi.object({
    pokemonKey: Joi.string().max(80).required(),
    shiny: Joi.boolean().default(false),
});

export const goBackgroundSchema = Joi.object({
    name: Joi.string().trim().max(120).required(),
    kind: Joi.string().valid('location', 'special').required(),
    location: Joi.string().trim().allow('').max(120),
    period: Joi.string().trim().allow('').max(120),
    source: Joi.string().trim().allow('').max(200),
    /** Data URL (archivo subido) o URL http(s); en edición, vacío deja la que estaba. */
    image: Joi.string().allow('').max(5 * 1024 * 1024),
    eligible: Joi.array().items(eligibleSchema).min(1).max(1500).required(),
    active: Joi.boolean(),
});

const slugify = (text: string) => text
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    .slice(0, 60) || 'fondo';

const uniqueKey = async (name: string) => {
    const base = `${CUSTOM_PREFIX}${slugify(name)}`;
    let key = base;
    for (let i = 2; await GoBackgroundModel.exists({key}); i++) key = `${base}-${i}`;
    return key;
};

/** Baja la imagen (data URL o URL), la sube al storage y mide la franja negra de abajo. */
const storeImage = async (key: string, image: string) => {
    let buffer: Buffer;
    let type: string;
    const dataUrl = image.match(/^data:([^;]+);base64,(.+)$/);
    if (dataUrl) {
        type = dataUrl[1];
        buffer = Buffer.from(dataUrl[2], 'base64');
    } else if (/^https?:\/\//.test(image)) {
        const response = await (globalThis as any).fetch(image);
        if (!response.ok) throw new ApiError(400, `No se pudo bajar la imagen (${response.status})`, 'Bad Request');
        type = response.headers.get('content-type') || 'image/png';
        buffer = Buffer.from(await response.arrayBuffer());
    } else {
        throw new ApiError(400, 'La imagen tiene que ser un archivo o una URL http(s)', 'Bad Request');
    }
    if (!type.startsWith('image/')) throw new ApiError(400, 'El archivo no es una imagen', 'Bad Request');

    let cropBottom = 0;
    if (type === 'image/png') {
        try {
            cropBottom = detectBottomBand(buffer);
        } catch {
            cropBottom = 0;
        }
    }
    const response = await storageService.uploadGoBackgroundImageByBase64(key, `data:${type};base64,${buffer.toString('base64')}`);
    return {image: response.data.previewLink as string, cropBottom};
};

/** Que todos los pokémon existan en el catálogo; sin repetidos. */
const checkEligible = async (eligible: { pokemonKey: string, shiny: boolean }[]) => {
    const unique = [...new Map(eligible.map(item => [item.pokemonKey, item])).values()];
    const keys = unique.map(item => item.pokemonKey);
    const found = new Set((await GoPokemonModel.find({key: {$in: keys}}, {key: 1}).lean()).map((pokemon: any) => pokemon.key));
    const missing = keys.filter(key => !found.has(key));
    if (missing.length) throw new ApiError(400, `No están en el catálogo de GO: ${missing.join(', ')}`, 'Bad Request');
    return unique.map(item => ({pokemonKey: item.pokemonKey, shiny: !!item.shiny, shadow: false, dynamax: false, evolveOnly: false}));
};

const text = (value?: string) => value?.trim() || undefined;

const list = async (req: Req, res: Response, next: NextFunction) => {
    try {
        res.json(await GoBackgroundModel.find({manual: true}).select('-_id -__v').sort({order: 1}).lean());
    } catch (error) {
        logger.error('Error listing manual go backgrounds', {req, error});
        next(error);
    }
};

const create = async (req: Req, res: Response, next: NextFunction) => {
    try {
        const body = req.body;
        if (!body.image) return next(new ApiError(400, 'Falta la imagen del fondo', 'Bad Request'));
        const eligible = await checkEligible(body.eligible);
        const key = await uniqueKey(body.name);
        const last = await GoBackgroundModel.findOne({manual: true}, {order: 1}).sort({order: -1}).lean();
        const stored = await storeImage(key, body.image);

        const created = await new GoBackgroundModel({
            key,
            name: body.name,
            kind: body.kind,
            location: text(body.location),
            period: text(body.period),
            source: text(body.source),
            ...stored,
            imageStored: true,
            eligible,
            order: Math.max(MANUAL_ORDER, ((last as any)?.order ?? MANUAL_ORDER - 1) + 1),
            active: body.active ?? true,
            manual: true,
            syncedAt: new Date(),
        }).save();
        res.status(201).json(created.toObject());
    } catch (error) {
        if (error instanceof ApiError) return next(error);
        logger.error('Error creating manual go background', {req, error});
        next(error);
    }
};

const update = async (req: Req, res: Response, next: NextFunction) => {
    try {
        const {key} = req.params;
        const current = await GoBackgroundModel.findOne({key, manual: true}).lean();
        if (!current) return next(new ApiError(404, 'Fondo manual no encontrado', 'Not Found'));
        const body = req.body;
        const eligible = await checkEligible(body.eligible);
        /* Si la imagen no cambió, el cliente manda la misma URL del storage: no se vuelve a subir. */
        const stored = body.image && body.image !== current.image ? await storeImage(key, body.image) : {};

        const updated = await GoBackgroundModel.findOneAndUpdate({key, manual: true}, {
            $set: {
                name: body.name,
                kind: body.kind,
                location: text(body.location),
                period: text(body.period),
                source: text(body.source),
                ...stored,
                eligible,
                active: body.active ?? current.active,
            },
        }, {new: true}).select('-_id -__v').lean();
        res.json(updated);
    } catch (error) {
        if (error instanceof ApiError) return next(error);
        logger.error('Error updating manual go background', {req, error});
        next(error);
    }
};

/**
 * Borra el fondo. Las marcas de los usuarios (`bg:<key>`) quedan en sus
 * estados sin mostrarse: si se vuelve a crear con la misma key, reaparecen.
 * Para ocultarlo sin perder nada, mejor desactivarlo.
 */
const remove = async (req: Req, res: Response, next: NextFunction) => {
    try {
        const deleted = await GoBackgroundModel.findOneAndDelete({key: req.params.key, manual: true});
        if (!deleted) return next(new ApiError(404, 'Fondo manual no encontrado', 'Not Found'));
        res.status(204).end();
    } catch (error) {
        logger.error('Error removing manual go background', {req, error});
        next(error);
    }
};

export const goBackgroundAdminController = {list, create, update, remove};
