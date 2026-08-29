import {GameDexEntry} from './game.interface';
import {visibleConditions} from './game.messages';

export const ALL_ZONES = 'Todo';

/**
 * El diseño agrupa el pokedex por tipo de zona. PokeAPI no expone esa
 * categoría, así que se deriva del área y el método del mejor encuentro.
 * Es una heurística sobre el slug: si no matchea nada cae en "Otros".
 */
const WATER_METHODS = /rod|surf|seaweed|bubbling|feebas/;
const CAVE = /cave|cavern|tunnel|mt-|mount-|well|chamber|tower|ruins|den|depths|hideout|path|pillar/;
const TOWN = /city|town|village|park|plateau|island|resort|safari/;
const ROUTE = /route|road|sea-route/;

export const zoneOf = (entry: GameDexEntry): string => {
    const best = entry.encounters[0];
    if (!best) return 'Evoluciones';
    if (WATER_METHODS.test(best.method)) return 'Agua';
    const slug = best.locationSlug;
    if (CAVE.test(slug)) return 'Cuevas';
    if (ROUTE.test(slug)) return 'Rutas';
    if (TOWN.test(slug)) return 'Ciudades';
    return 'Otros';
};

/** Orden fijo para que las zonas no bailen entre juegos. */
const ZONE_ORDER = ['Rutas', 'Ciudades', 'Cuevas', 'Agua', 'Otros', 'Evoluciones'];

export interface ZoneProgress {
    name: string;
    caught: number;
    total: number;
    percent: number;
}

export const zoneProgress = (entries: GameDexEntry[]): ZoneProgress[] => {
    const byZone = new Map<string, GameDexEntry[]>();
    entries.forEach((entry) => {
        const zone = zoneOf(entry);
        if (!byZone.has(zone)) byZone.set(zone, []);
        byZone.get(zone)!.push(entry);
    });

    const build = (name: string, pool: GameDexEntry[]): ZoneProgress => {
        const caught = pool.filter((e) => e.caught).length;
        return {name, caught, total: pool.length, percent: pool.length ? Math.round((caught / pool.length) * 100) : 0};
    };

    // Solo se listan las zonas que existen en este juego: mostrar "Agua 0/0"
    // en un pokedex sin agua sería ruido.
    const zones = ZONE_ORDER.filter((zone) => byZone.has(zone)).map((zone) => build(zone, byZone.get(zone)!));
    return [build(ALL_ZONES, entries), ...zones];
};

/** Filtros de método, en los términos del diseño. */
export const METHOD_FILTERS: Record<string, RegExp> = {
    'Hierba alta': /^(walk|dark-grass|.*grass-spots|.*flowers|rough-terrain)$/,
    'Surf': /surf/,
    'Pesca': /rod/,
    'Regalo': /gift/,
};

export const METHOD_FILTER_NAMES = Object.keys(METHOD_FILTERS);
export const CONDITION_FILTER_NAMES = ['De día', 'De mañana', 'De noche'];

export interface DexFilters {
    query: string;
    onlyMissing: boolean;
    zone: string;
    method: string | null;
    condition: string | null;
}

export const applyFilters = (entries: GameDexEntry[], filters: DexFilters): GameDexEntry[] => {
    const query = filters.query.toLowerCase().trim();

    return entries.filter((entry) => {
        if (filters.onlyMissing && entry.caught) return false;
        if (filters.zone !== ALL_ZONES && zoneOf(entry) !== filters.zone) return false;

        if (filters.method) {
            const pattern = METHOD_FILTERS[filters.method];
            if (!entry.encounters.some((e) => pattern.test(e.method))) return false;
        }

        if (filters.condition) {
            const wanted = filters.condition;
            if (!entry.encounters.some((e) => visibleConditions(e.conditions).includes(wanted))) return false;
        }

        if (query) {
            const matchesName = entry.pokemonName.toLowerCase().includes(query);
            const matchesNumber = String(entry.entryNumber).includes(query);
            if (!matchesName && !matchesNumber) return false;
        }

        return true;
    });
};

/** Agrupado por ubicación: usa el mejor encuentro, igual que el diseño. */
export const groupByLocation = (entries: GameDexEntry[]): { place: string; entries: GameDexEntry[] }[] => {
    const map = new Map<string, GameDexEntry[]>();
    entries.forEach((entry) => {
        const place = entry.encounters[0]?.location ?? 'Sin encuentro salvaje';
        if (!map.has(place)) map.set(place, []);
        map.get(place)!.push(entry);
    });
    return [...map.entries()]
        .map(([place, list]) => ({place, entries: list}))
        .sort((a, b) => b.entries.length - a.entries.length || a.place.localeCompare(b.place));
};
