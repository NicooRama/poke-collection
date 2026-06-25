import {NextFunction, Response} from "express";

const toStatusRecords = (variants: any) =>
    Array.isArray(variants)
        ? variants
            .filter((variant: any) => variant && variant.variantId)
            .map((variant: any) => ({variantId: variant.variantId, status: variant.status}))
        : variants;

/**
 * Variant catalog data (name, images, ...) is sourced from the `tomyVariants`
 * collection; only `{variantId, status}` is persisted on a figure. This strips
 * any hydrated catalog fields the client echoes back, for both the per-figure
 * body (`req.body.variants`) and the full group body (`req.body.pokemons[]`).
 */
export const normalizeFigureVariants = (req: any, res: Response, next: NextFunction) => {
    if (Array.isArray(req.body.variants)) {
        req.body.variants = toStatusRecords(req.body.variants);
    }
    if (Array.isArray(req.body.pokemons)) {
        req.body.pokemons.forEach((pokemon: any) => {
            if (Array.isArray(pokemon.variants)) {
                pokemon.variants = toStatusRecords(pokemon.variants);
            }
        });
    }
    next();
};
