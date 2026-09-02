import {GameAvailability, GameComparisonEntry, PlayableGame} from './game.interface';

/**
 * Derivaciones de la comparación entre juegos. Igual que en `game.filters`, el
 * back devuelve la comparación completa y todo el recorte se hace acá para que
 * cambiar de filtro no dispare un request.
 */

export const COMPARE_URL = '/juegos/comparar';

/**
 * Los juegos elegidos viven en la query (`?juegos=red,blue`) para que la
 * comparación sobreviva al refresh y se pueda compartir el link, igual que la
 * versión en la url del pokédex.
 */
export const COMPARE_PARAM = 'juegos';

export const compareUrlFor = (versions: string[]) =>
    versions.length ? `${COMPARE_URL}?${COMPARE_PARAM}=${versions.join(',')}` : COMPARE_URL;

export const parseComparedVersions = (raw: string | null, max: number): string[] =>
    [...new Set((raw ?? '').split(',').map((version) => version.trim()).filter(Boolean))].slice(0, max);

export const isAvailable = (availability: GameAvailability) => availability.source !== 'absent';

/** Está en alguno de los juegos comparados y falta en algún otro. */
export const differs = (entry: GameComparisonEntry): boolean => {
    const present = entry.availability.filter(isAvailable).length;
    return present > 0 && present < entry.availability.length;
};

export const isInAll = (entry: GameComparisonEntry): boolean => entry.availability.every(isAvailable);

/** Key del juego cuando es exclusivo de uno solo de los comparados; si no, null. */
export const exclusiveTo = (entry: GameComparisonEntry): string | null => {
    const present = entry.availability.filter(isAvailable);
    return present.length === 1 ? present[0].version : null;
};

export type ComparisonMode = 'diff' | 'common' | 'all';

export const COMPARISON_MODES: { key: ComparisonMode; label: string }[] = [
    {key: 'diff', label: 'Diferencias'},
    {key: 'common', label: 'En los dos'},
    {key: 'all', label: 'Todos'},
];

/** Con tres juegos la pestaña del medio ya no son "los dos". */
export const modeLabel = (mode: ComparisonMode, comparedCount: number) =>
    mode === 'common' && comparedCount > 2
        ? 'En todos'
        : COMPARISON_MODES.find((option) => option.key === mode)!.label;

export interface ComparisonFilters {
    query: string;
    mode: ComparisonMode;
    /** Key del juego cuando se pide "sólo los de X"; null = sin filtrar. */
    onlyIn: string | null;
}

export const applyComparisonFilters = (
    entries: GameComparisonEntry[],
    filters: ComparisonFilters,
): GameComparisonEntry[] => {
    const query = filters.query.toLowerCase().trim();

    return entries.filter((entry) => {
        if (filters.mode === 'diff' && !differs(entry)) return false;
        if (filters.mode === 'common' && !isInAll(entry)) return false;
        if (filters.onlyIn && exclusiveTo(entry) !== filters.onlyIn) return false;

        if (query) {
            const matchesName = entry.pokemonName.toLowerCase().includes(query);
            const matchesNumber = String(entry.pokemonId).includes(query);
            if (!matchesName && !matchesNumber) return false;
        }

        return true;
    });
};

export interface VersionSummary {
    game: PlayableGame;
    /** Cuántos de la unión se consiguen en este juego. */
    available: number;
    /** Cuántos son exclusivos de este juego entre los comparados. */
    exclusive: number;
}

export const comparisonSummary = (
    entries: GameComparisonEntry[],
    versions: PlayableGame[],
): VersionSummary[] =>
    versions.map((game, index) => ({
        game,
        available: entries.filter((entry) => isAvailable(entry.availability[index])).length,
        exclusive: entries.filter((entry) => exclusiveTo(entry) === game.key).length,
    }));
