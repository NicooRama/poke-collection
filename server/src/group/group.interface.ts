import { Provider } from "../provider/provider.interface";

export enum Status {
    owned = 'owned',
    shipped = 'shipped',
    pending = 'pending',
    perfect = 'perfect',
}
/**
 * Per-figure variant state persisted on the group. The variant catalog data
 * (name, images, ...) lives in the `tomyVariants` collection; only the status,
 * keyed by the catalog entry id, is stored here.
 */
export interface VariantStatus {
    variantId: string;
    status: Status;
}

/**
 * Variant as returned by the API: the `tomyVariants` catalog entry merged with
 * the figure's stored status. Never persisted on the group.
 */
export interface HydratedVariant {
    variantId: string;
    name: string;
    images: string[];
    code?: string;
    status: Status;
}

export interface Group {
    order: number,
    userId: string,
    pokemons: {
        name: string;
        id: number;
        image: string;
        isBootLeg: boolean;
        isOriginal: boolean;
        isVintage: boolean;
        withBox: boolean;
        status: Status
        providers: Provider[];
        variants: VariantStatus[];
    }[];
    providers: Provider[]
}
