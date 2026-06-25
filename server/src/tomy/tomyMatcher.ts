import axios from 'axios';
import {TomyFormType} from "./tomyVariant.interface";

export interface MatchResult {
    matched: boolean;
    pokemonNumber: number | null;
    pokemonName: string | null;
    formType: TomyFormType | null;
    variantName: string;
}

interface SpeciesEntry {
    id: number;
    name: string;   // pokeapi slug, e.g. "mr-mime"
    display: string; // "Mr Mime"
    norm: string;   // normalized, space separated, e.g. "mr mime"
    tight: string;  // normalized without spaces, e.g. "mrmime"
}

// Form modifiers that appear in a label alongside the species name. Longer
// keywords are listed before their shorter aliases so they win when both match.
const FORM_KEYWORDS: { kw: string; type: TomyFormType }[] = [
    {kw: 'gigantamax', type: 'gigantamax'},
    {kw: 'gmax', type: 'gigantamax'},
    {kw: 'dynamax', type: 'dynamax'},
    {kw: 'mega', type: 'mega'},
    {kw: 'alolan', type: 'alola'},
    {kw: 'alola', type: 'alola'},
    {kw: 'galarian', type: 'galar'},
    {kw: 'galar', type: 'galar'},
    {kw: 'hisuian', type: 'hisui'},
    {kw: 'hisui', type: 'hisui'},
    {kw: 'paldean', type: 'paldea'},
    {kw: 'paldea', type: 'paldea'},
];

const norm = (s: string): string =>
    s.normalize('NFKD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        // Preserve gender markers so "Nidoran♀/♂" map to the "nidoran-f/-m" species.
        .replace(/♀/g, ' f ')
        .replace(/♂/g, ' m ')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim()
        .replace(/\s+/g, ' ');

const tight = (s: string): string => norm(s).replace(/\s/g, '');

const titleCase = (s: string): string =>
    s.replace(/\b\w/g, c => c.toUpperCase());

const getIdFromUrl = (url: string): number =>
    Number(url.split('/').filter(Boolean).pop());

/**
 * Builds a matcher from the full pokemon-species list (single PokeAPI call).
 * The matcher associates each scraped caption with an existing pokemon by
 * locating the longest species name contained in the caption.
 */
export const createMatcher = async (): Promise<(label: string) => MatchResult> => {
    const {data} = await axios.get('https://pokeapi.co/api/v2/pokemon-species?limit=100000');

    const species: SpeciesEntry[] = data.results
        .map((r: any) => {
            const spaced = r.name.replace(/-/g, ' ');
            return {
                id: getIdFromUrl(r.url),
                name: r.name,
                display: titleCase(spaced),
                norm: norm(spaced),
                tight: tight(r.name),
            };
        })
        // Match longer names first so "mr mime" wins over "mime", etc.
        .sort((a: SpeciesEntry, b: SpeciesEntry) => b.norm.length - a.norm.length);

    return (label: string): MatchResult => {
        const cleaned = label.replace(/\btomy\b/gi, '');
        const paddedNorm = ` ${norm(cleaned)} `;
        const tightLabel = tight(cleaned);

        // Detect a special form keyword anywhere in the label.
        let formType: TomyFormType | null = null;
        for (const f of FORM_KEYWORDS) {
            if (paddedNorm.includes(` ${f.kw} `)) {
                formType = f.type;
                break;
            }
        }

        // Find the longest species name present in the label.
        let found: SpeciesEntry | null = null;
        for (const sp of species) {
            const asWords = paddedNorm.includes(` ${sp.norm} `);
            // Fallback for names with punctuation (e.g. "Farfetch'd" vs "farfetchd").
            const asTight = sp.tight.length >= 5 && tightLabel.includes(sp.tight);
            if (asWords || asTight) {
                found = sp;
                break;
            }
        }

        // Build the descriptor: label minus species, form keyword and "tomy".
        let descriptor = paddedNorm;
        if (found) descriptor = descriptor.replace(` ${found.norm} `, ' ');
        for (const f of FORM_KEYWORDS) {
            descriptor = descriptor.replace(` ${f.kw} `, ' ');
        }
        descriptor = descriptor.trim().replace(/\s+/g, ' ');
        const variantName = descriptor ? titleCase(descriptor) : 'Standard';

        return {
            matched: !!found,
            pokemonNumber: found ? found.id : null,
            pokemonName: found ? found.display : null,
            formType,
            variantName,
        };
    };
};
