import {NextFunction, Response} from "express";
import {Types} from "mongoose";
import {POKEMON_VARIANT_PATH, storageService} from "../shared/storage.service";
import {logger} from "../core/logger";

type VariantImage = string | { url?: string; file?: string };

const isAlreadyStored = (url: string) => url.includes(POKEMON_VARIANT_PATH);

/**
 * Resolves a single variant image into a stored URL string.
 * - Objects with a base64 `file` (new uploads) are uploaded to the storage service.
 * - URLs already pointing to our storage path are kept as is (no re-upload).
 * - Any other URL (a freshly pasted external link) is copied into the storage service.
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

const normalizeVariantImages = async (variant: any) => {
    if (!variant || !Array.isArray(variant.images)) return;
    const resolved: string[] = [];
    for (const image of variant.images) {
        try {
            const url = await resolveImage(image);
            if (url) resolved.push(url);
        } catch (error) {
            logger.error('Error found resolving variant image', {error});
            // Never persist a raw {url, file} object into the [String] field.
            const fallback = typeof image === 'string' ? image : image?.url;
            if (fallback) resolved.push(fallback);
        }
    }
    variant.images = resolved;
};

const processVariants = async (variants: any[]) => {
    for (const variant of variants) {
        await normalizeVariantImages(variant);
    }
};

/**
 * Uploads any new variant images (base64 files) to the storage service and
 * normalizes every variant image into a URL string before persistence.
 * Handles both the per-pokemon body (`req.body.variants`) and the full group
 * body (`req.body.pokemons[].variants`).
 */
export const uploadVariantImages = async (req: any, res: Response, next: NextFunction) => {
    try {
        if (Array.isArray(req.body.variants)) {
            await processVariants(req.body.variants);
        }
        if (Array.isArray(req.body.pokemons)) {
            for (const pokemon of req.body.pokemons) {
                if (Array.isArray(pokemon.variants)) {
                    await processVariants(pokemon.variants);
                }
            }
        }
    } catch (error) {
        logger.error('Error found on variant images upload', {req, error});
    }

    next();
};
