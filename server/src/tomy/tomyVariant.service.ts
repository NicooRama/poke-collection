import {TomyVariantModel} from "./tomyVariant.model";
import {TomyVariant} from "./tomyVariant.interface";

/**
 * Upserts a scraped variant keyed by (region, sourceImageUrl) so the script is
 * idempotent: re-running it updates existing records instead of duplicating them.
 */
const upsert = async (variant: Omit<TomyVariant, 'createdAt'>) => {
    return TomyVariantModel.findOneAndUpdate(
        {region: variant.region, sourceImageUrl: variant.sourceImageUrl},
        {$set: variant, $setOnInsert: {createdAt: new Date()}},
        {upsert: true, new: true},
    );
};

const findByRegion = (region: string) => TomyVariantModel.find({region}).lean();

/**
 * Source-image URLs already stored for a region with a full set of 4 images.
 * Used to make live re-runs resumable (skip what was already uploaded).
 */
const findStoredSourceUrls = async (region: string): Promise<Set<string>> => {
    const docs = await TomyVariantModel.find(
        {region, 'images.3': {$exists: true}},
        {sourceImageUrl: 1, _id: 0},
    ).lean();
    return new Set(docs.map((d: any) => d.sourceImageUrl));
};

export const TomyVariantService = {
    upsert,
    findByRegion,
    findStoredSourceUrls,
};
