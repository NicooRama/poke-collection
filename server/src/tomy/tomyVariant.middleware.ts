import {NextFunction, Response} from "express";
import {Types} from "mongoose";
import {POKEMON_VARIANT_PATH, storageService} from "../shared/storage.service";
import {logger} from "../core/logger";

type VariantImage = string | { url?: string; file?: string };

const isAlreadyStored = (url: string) => url.includes(POKEMON_VARIANT_PATH);

/**
 * Resolves a single image into a stored URL string:
 * - objects with a base64 `file` (new uploads) are uploaded to storage,
 * - URLs already on our storage path are kept as is,
 * - any other URL is copied into the storage service.
 */
const resolveImage = async (image: VariantImage): Promise<string | null> => {
    if (!image) return null;

    const file = typeof image === 'string' ? undefined : image.file;
    const url = typeof image === 'string' ? image : image.url;

    if (file) {
        const name = new Types.ObjectId().toString();
        const response = await storageService.uploadPokemonVariantImageByBase64(name, file);
        return response.data.previewLink;
    }

    if (!url) return null;
    if (isAlreadyStored(url)) return url;

    const name = new Types.ObjectId().toString();
    const response = await storageService.uploadPokemonVariantImageByUrl(name, url);
    return response.data.previewLink;
};

const resolveImages = async (images: VariantImage[]): Promise<string[]> => {
    const resolved: string[] = [];
    for (const image of images) {
        try {
            const url = await resolveImage(image);
            if (url) resolved.push(url);
        } catch (error) {
            logger.error('Error found resolving tomy variant image', {error});
            const fallback = typeof image === 'string' ? image : image?.url;
            if (fallback) resolved.push(fallback);
        }
    }
    return resolved;
};

/**
 * Normalizes a tomy variant body before persistence:
 * - uploads any new images and reduces them to stored URL strings,
 * - guarantees a unique `sourceImageUrl` so the {region, sourceImageUrl} unique
 *   index never collides for manually-created variants,
 * - derives `matched` from the presence of a pokemonNumber,
 * - drops immutable / server-managed fields.
 */
export const normalizeTomyVariant = async (req: any, res: Response, next: NextFunction) => {
    try {
        if (Array.isArray(req.body.images)) {
            req.body.images = await resolveImages(req.body.images);
        }
    } catch (error) {
        logger.error('Error found on tomy variant images upload', {req, error});
    }

    if (!req.body.sourceImageUrl) {
        req.body.sourceImageUrl = `manual:${new Types.ObjectId().toString()}`;
    }
    req.body.matched = req.body.pokemonNumber !== null && req.body.pokemonNumber !== undefined;

    delete req.body._id;
    delete req.body.__v;
    delete req.body.createdAt;

    next();
};
