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

export const TOMY_REGIONS: TomyRegion[] = ['kanto', 'johto', 'hoenn', 'sinnoh', 'unova', 'kalos', 'alola'];
export const TOMY_FORM_TYPES: TomyFormType[] = ['mega', 'gigantamax', 'dynamax', 'alola', 'galar', 'hisui', 'paldea'];

export interface TomyVariant {
    _id?: string;
    region?: TomyRegion | null;
    rawLabel?: string;
    pokemonNumber: number | null;
    pokemonName: string | null;
    matched?: boolean;
    formType: TomyFormType | null;
    variantName: string;
    code?: string | null;
    sourceImageUrl?: string;
    images: string[];
    createdAt?: string;
}
