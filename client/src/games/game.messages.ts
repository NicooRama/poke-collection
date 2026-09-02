export const GameMessages = {
    LOAD_GAMES_ERROR: 'No se pudo cargar el listado de juegos',
    LOAD_DEX_ERROR: 'No se pudo cargar el pokedex del juego',
    LOAD_COMPARISON_ERROR: 'No se pudo comparar los juegos elegidos',
    UPDATE_ERROR: 'No se pudo guardar el progreso',
};

/** Métodos de encuentro de PokeAPI a algo legible en castellano. */
export const encounterMethodLabels: Record<string, string> = {
    walk: 'Hierba alta',
    'dark-grass': 'Hierba oscura',
    'grass-spots': 'Manchas de hierba',
    'cave-spots': 'Manchas de cueva',
    'bridge-spots': 'Manchas del puente',
    surf: 'Surf',
    'surf-spots': 'Manchas de agua',
    'old-rod': 'Caña vieja',
    'good-rod': 'Caña buena',
    'super-rod': 'Súper caña',
    'super-rod-spots': 'Súper caña (manchas)',
    'rock-smash': 'Golpe roca',
    headbutt: 'Cabezazo',
    'headbutt-low': 'Cabezazo (poco común)',
    'headbutt-normal': 'Cabezazo',
    'headbutt-high': 'Cabezazo (común)',
    gift: 'Regalo',
    'gift-egg': 'Huevo de regalo',
    'npc-trade': 'Intercambio con NPC',
    static: 'Encuentro fijo',
    pokeflute: 'Flauta poké',
    'squirt-bottle': 'Botella spray',
    'wailmer-pail': 'Regadera',
    seaweed: 'Alga',
    'roaming-grass': 'Itinerante (tierra)',
    'roaming-water': 'Itinerante (agua)',
    'devon-scope': 'Devon Scope',
    'feebas-tile-fishing': 'Pesca en losa de Feebas',
    'island-scan': 'Escáner insular',
    sos: 'Llamada de auxilio',
    'sos-from-bubbling-spot': 'Llamada de auxilio (burbujas)',
    'bubbling-spots': 'Manchas burbujeantes',
    'berry-trees': 'Árboles de baya',
    horde: 'Horda',
    overworld: 'En el mapa',
    'overworld-water': 'En el mapa (agua)',
    'overworld-flying': 'En el mapa (volando)',
    'overworld-special': 'En el mapa (especial)',
    'rough-terrain': 'Terreno escarpado',
    'max-raid': 'Incursión Max',
    'max-raid-fixed': 'Incursión Max (fija)',
    'yellow-flowers': 'Flores amarillas',
    'purple-flowers': 'Flores moradas',
    'red-flowers': 'Flores rojas',
};

export const evolutionTriggerLabels: Record<string, string> = {
    'level-up': 'Subir de nivel',
    trade: 'Intercambio',
    'use-item': 'Usar objeto',
    shed: 'Espacio libre en el equipo',
    spin: 'Girar',
    'tower-of-darkness': 'Torre Oscuridad',
    'tower-of-waters': 'Torre Agua',
    'three-critical-hits': 'Tres golpes críticos',
    'take-damage': 'Recibir daño',
    'agile-style-move': 'Movimiento estilo fuerte',
    'strong-style-move': 'Movimiento estilo ágil',
    'recoil-damage': 'Daño de retroceso',
    other: 'Método especial',
};

export const timeOfDayLabels: Record<string, string> = {
    day: 'de día',
    night: 'de noche',
    dusk: 'al atardecer',
};

const titleize = (slug: string) => slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

export const encounterMethodLabel = (method: string) => encounterMethodLabels[method] || titleize(method);

/**
 * Condiciones de encuentro que aportan algo al jugador. Las negativas
 * (`swarm-no`, `radar-off`) describen el estado normal del juego, así que
 * mostrarlas sería ruido.
 */
const encounterConditionLabels: Record<string, string> = {
    'time-morning': 'De mañana',
    'time-day': 'De día',
    'time-night': 'De noche',
    'swarm-yes': 'En enjambre',
    'radar-on': 'Con PokéRadar',
    'season-spring': 'Primavera',
    'season-summer': 'Verano',
    'season-autumn': 'Otoño',
    'season-winter': 'Invierno',
    'story-progress-hall-of-fame': 'Tras la Liga',
    'story-progress-before-hall-of-fame': 'Antes de la Liga',
    'story-progress-national-dex': 'Con Pokédex Nacional',
    'bug-catching-contest-yes': 'En el Concurso de Bichos',
};

const conditionPrefixLabels: [RegExp, (value: string) => string][] = [
    [/^weather-/, (v) => `Con ${v.replace('weather-', '').replace(/-/g, ' ')}`],
    [/^season-/, (v) => titleize(v.replace('season-', ''))],
    [/^slot2-/, (v) => `Con cartucho ${titleize(v.replace('slot2-', ''))}`],
    [/^radio-/, (v) => `Radio en ${titleize(v.replace('radio-', ''))}`],
    [/^max-den-/, (v) => titleize(v.replace('max-den-', 'Guarida '))],
    [/^honey-tree-group-/, () => 'Árbol de miel'],
];

/** null = no mostrarla. */
export const encounterConditionLabel = (condition: string): string | null => {
    if (encounterConditionLabels[condition]) return encounterConditionLabels[condition];
    // Negativas: describen el estado por defecto, no aportan nada.
    if (/-(no|off|none|not-mentioned)$/.test(condition)) return null;
    for (const [pattern, format] of conditionPrefixLabels) {
        if (pattern.test(condition)) return format(condition);
    }
    return titleize(condition);
};

/** Condiciones visibles de un encuentro, ya etiquetadas y sin las negativas. */
export const visibleConditions = (conditions: string[]): string[] =>
    (conditions || []).map(encounterConditionLabel).filter((c): c is string => !!c);

/** Arma una frase legible con la condición de evolución para el juego elegido. */
export const evolutionDescription = (evolution: {
    trigger: string;
    minLevel?: number | null;
    item?: string | null;
    heldItem?: string | null;
    timeOfDay?: string | null;
    location?: string | null;
    minHappiness?: number | null;
    minAffection?: number | null;
    minBeauty?: number | null;
    knownMove?: string | null;
    knownMoveType?: string | null;
    tradeSpecies?: string | null;
    needsOverworldRain?: boolean | null;
    needsSpecialRock?: boolean | null;
    minSteps?: number | null;
    turnUpsideDown?: boolean | null;
}): string => {
    const parts: string[] = [];

    if (evolution.trigger === 'use-item' && evolution.item) {
        parts.push(`usando ${titleize(evolution.item)}`);
    } else if (evolution.trigger === 'trade') {
        parts.push(evolution.tradeSpecies ? `intercambiando por ${titleize(evolution.tradeSpecies)}` : 'por intercambio');
        if (evolution.heldItem) parts.push(`llevando ${titleize(evolution.heldItem)}`);
    } else {
        if (evolution.minLevel) parts.push(`a nivel ${evolution.minLevel}`);
        else parts.push(evolutionTriggerLabels[evolution.trigger]?.toLowerCase() || titleize(evolution.trigger).toLowerCase());
        if (evolution.heldItem) parts.push(`llevando ${titleize(evolution.heldItem)}`);
        if (evolution.item) parts.push(`usando ${titleize(evolution.item)}`);
    }

    if (evolution.minHappiness) parts.push(`con felicidad ${evolution.minHappiness}+`);
    if (evolution.minAffection) parts.push(`con afecto ${evolution.minAffection}+`);
    if (evolution.minBeauty) parts.push(`con belleza ${evolution.minBeauty}+`);
    if (evolution.knownMoveType) parts.push(`sabiendo un movimiento de tipo ${titleize(evolution.knownMoveType)}`);
    if (evolution.knownMove) parts.push(`sabiendo ${titleize(evolution.knownMove)}`);
    if (evolution.minSteps) parts.push(`tras ${evolution.minSteps} pasos`);
    if (evolution.location) parts.push(`en ${titleize(evolution.location)}`);
    if (evolution.needsSpecialRock) parts.push('cerca de la roca especial');
    if (evolution.needsOverworldRain) parts.push('con lluvia');
    if (evolution.turnUpsideDown) parts.push('dando vuelta la consola');
    if (evolution.timeOfDay) parts.push(timeOfDayLabels[evolution.timeOfDay] || evolution.timeOfDay);

    return parts.join(' ');
};
