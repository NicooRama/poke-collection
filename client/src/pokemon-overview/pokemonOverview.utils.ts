import {formatName} from '../pokes/pokemon.utils';

/*
 * La PokeAPI devuelve casi todo en slugs en inglés (`special-attack`,
 * `medium-slow`, `level-up`). Los que tienen un conjunto cerrado y chico de
 * valores se traducen acá; el resto —habilidades, movimientos, objetos, que son
 * cientos— se muestran formateados, porque traducirlos pediría un pedido extra a
 * la API por cada uno.
 */

const statLabels: Record<string, string> = {
    'hp': 'PS',
    'attack': 'Ataque',
    'defense': 'Defensa',
    'special-attack': 'At. Esp.',
    'special-defense': 'Def. Esp.',
    'speed': 'Velocidad',
};

export const statLabel = (name: string) => statLabels[name] ?? formatName(name);

/** El techo de cualquier stat base en la serie principal. */
export const MAX_BASE_STAT = 255;

const typeLabels: Record<string, string> = {
    normal: 'Normal', fire: 'Fuego', water: 'Agua', grass: 'Planta', electric: 'Eléctrico',
    ice: 'Hielo', fighting: 'Lucha', poison: 'Veneno', ground: 'Tierra', flying: 'Volador',
    psychic: 'Psíquico', bug: 'Bicho', rock: 'Roca', ghost: 'Fantasma', dragon: 'Dragón',
    dark: 'Siniestro', steel: 'Acero', fairy: 'Hada', stellar: 'Astral',
};

export const typeLabel = (type: string) => typeLabels[type] ?? formatName(type);

const growthRateLabels: Record<string, string> = {
    'slow': 'Lento',
    'medium': 'Medio',
    'fast': 'Rápido',
    'medium-slow': 'Medio lento',
    'slow-then-very-fast': 'Errático',
    'fast-then-very-slow': 'Fluctuante',
};

export const growthRateLabel = (rate: string | null) => (rate ? growthRateLabels[rate] ?? formatName(rate) : '—');

const moveMethodLabels: Record<string, string> = {
    'level-up': 'Nivel',
    'machine': 'MT / MO',
    'egg': 'Huevo',
    'tutor': 'Tutor',
};

export const moveMethodLabel = (method: string | null) => (method ? moveMethodLabels[method] ?? formatName(method) : '—');

/** La PokeAPI mide la altura en decímetros. */
export const formatHeight = (decimeters: number) => `${(decimeters / 10).toLocaleString('es-AR', {maximumFractionDigits: 1})} m`;

/** La PokeAPI mide el peso en hectogramos. */
export const formatWeight = (hectograms: number) => `${(hectograms / 10).toLocaleString('es-AR', {maximumFractionDigits: 1})} kg`;

/**
 * El reparto de género. La PokeAPI lo guarda como octavos de probabilidad de
 * que sea hembra, con -1 para los que no tienen género.
 */
export const formatGenderRate = (rate: number) => {
    if (rate < 0) return 'Sin género';
    const female = (rate / 8) * 100;
    if (female === 0) return 'Sólo macho';
    if (female === 100) return 'Sólo hembra';
    return `${100 - female}% ♂ · ${female}% ♀`;
};

/** Slugs de la PokeAPI a texto legible: `isle-of-armor` → "Isle of armor". */
export const display = (slug: string | null | undefined) => (slug ? formatName(slug) : '—');
