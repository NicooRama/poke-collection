export type TomyRegion =
    | 'kanto'
    | 'johto'
    | 'hoenn'
    | 'sinnoh'
    | 'unova'
    | 'kalos'
    | 'alola';

export type TomyFormType =
    | 'mega'
    | 'gigantamax'
    | 'dynamax'
    | 'alola'
    | 'galar'
    | 'hisui'
    | 'paldea';

export interface TomyVariant {
    /** Section of tomydatabase.weebly.com the figure was scraped from. */
    region: TomyRegion;
    /** Full caption text as shown on the source page, e.g. "Bulbasaur Different Color Tone Tomy". */
    rawLabel: string;
    /** National pokedex number of the matched pokemon, or null when unmatched. */
    pokemonNumber: number | null;
    /** Canonical pokemon name of the match, or null when unmatched. */
    pokemonName: string | null;
    /** Whether the label could be associated with an existing pokemon. */
    matched: boolean;
    /** Special form detected in the label (mega, alola, ...), or null. */
    formType: TomyFormType | null;
    /** Descriptor left after removing the pokemon name (e.g. "Different Color Tone"). */
    variantName: string;
    /** Optional collector/catalog code for the figure. */
    code?: string;
    /** Absolute URL of the original (uncropped) source image. */
    sourceImageUrl: string;
    /** The 4 cropped quadrant images (storage preview links in live mode, local paths in dry mode). */
    images: string[];
    createdAt: Date;
}
