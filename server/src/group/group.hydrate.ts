import {TomyVariantModel} from "../tomy/tomyVariant.model";
import {HydratedVariant, Status} from "./group.interface";

// "Standard" variants come first, the rest alphabetically, so the order is
// stable across requests regardless of how Mongo returns the $in matches.
const compareVariants = (a: any, b: any): number => {
    const aStd = (a.variantName || '').toLowerCase() === 'standard';
    const bStd = (b.variantName || '').toLowerCase() === 'standard';
    if (aStd !== bStd) return aStd ? -1 : 1;
    return (a.variantName || '').localeCompare(b.variantName || '');
};

/**
 * Builds the hydrated variant list for a figure: every `tomyVariants` catalog
 * entry whose `pokemonNumber` matches the figure id, merged with the per-figure
 * status stored on the group (defaulting to pending when not yet set).
 */
const buildVariants = (figure: any, catalogByNumber: Map<number, any[]>): HydratedVariant[] => {
    const catalog = (catalogByNumber.get(figure.id) || []).slice().sort(compareVariants);
    const statusById = new Map<string, string>(
        (figure.variants || [])
            .filter((variant: any) => variant && variant.variantId)
            .map((variant: any) => [String(variant.variantId), variant.status]),
    );
    return catalog.map((tomyVariant: any) => ({
        variantId: String(tomyVariant._id),
        name: tomyVariant.variantName || tomyVariant.rawLabel || figure.name,
        images: tomyVariant.images || [],
        code: tomyVariant.formType || undefined,
        status: (statusById.get(String(tomyVariant._id)) as Status) || Status.pending,
    }));
};

/**
 * Replaces each figure's persisted `variants` (status-only records) with the
 * catalog variants hydrated from `tomyVariants`. Mutates the given groups.
 */
export const hydrateGroupsVariants = async (groups: any[]): Promise<any[]> => {
    if (!groups || groups.length === 0) return groups;

    const ids = new Set<number>();
    groups.forEach((group) => (group.pokemons || []).forEach((figure: any) => {
        if (typeof figure.id === 'number') ids.add(figure.id);
    }));

    const catalog = ids.size > 0
        ? await TomyVariantModel.find({pokemonNumber: {$in: [...ids]}}).lean()
        : [];

    const catalogByNumber = new Map<number, any[]>();
    catalog.forEach((tomyVariant: any) => {
        const list = catalogByNumber.get(tomyVariant.pokemonNumber) || [];
        list.push(tomyVariant);
        catalogByNumber.set(tomyVariant.pokemonNumber, list);
    });

    groups.forEach((group) => (group.pokemons || []).forEach((figure: any) => {
        figure.variants = buildVariants(figure, catalogByNumber);
    }));

    return groups;
};

export const hydrateGroupVariants = async (group: any): Promise<any> => {
    if (!group) return group;
    await hydrateGroupsVariants([group]);
    return group;
};
