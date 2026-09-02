/**
 * Tokens tomados literalmente del diseño "Pokédex por juego".
 *
 * Van como hex y no como `theme.colors.*` a propósito: el diseño usa una escala
 * de neutros cálidos propia que no existe en el theme de la app (cuyos grises
 * son fríos). El naranja sí coincide con el primario, pero se deja acá para que
 * la pantalla quede consistente consigo misma.
 */
export const design = {
    surface: '#F6F5F2',
    white: '#fff',
    inputBg: '#F2F1EC',
    sidebarBg: '#FBFAF8',
    selectBg: '#FBFAF7',

    border: '#ECE9E1',
    borderCard: '#EDEAE2',
    borderControl: '#E7E4DC',
    borderSoft: '#F0EEE7',
    borderRule: '#E4E2DA',
    track: '#E7E4DC',

    text: '#16181A',
    textStrong: '#2B2D2F',
    textBody: '#5C5A54',
    textMuted: '#8C867A',
    textFaint: '#A29B8C',
    textGhost: '#C4BEB0',

    accent: '#F08000',
    accentDeep: '#EF5F00',
    accentLight: '#FF9D2E',
    accentText: '#B35A00',
    accentTextDeep: '#C25E00',
    moreBg: '#FFF9EF',
    moreBorder: '#EFE6D6',
    pillBg: '#FFF3E2',
    regionActiveBg: '#FFF6EA',

    caught: '#3F9A57',
    caughtBg: '#EFF7F0',
    caughtBorder: '#DCEEDE',
    checkboxBorder: '#DDD9CF',

    evoBg: '#EEF2FF',
    evoText: '#4356A8',

    /* Comparador de juegos: el verde de "capturado" ya dice "está", así que
       falta el par para "no está". Es un rojo desaturado para que la grilla no
       se lea como una pantalla de error. */
    missing: '#C0503F',
    missingBg: '#FBF1EF',
    missingBorder: '#F1DCD7',
};

/** Chips de condición: noche en azul, día/mañana en ámbar, el resto neutro. */
export const conditionChipColors = (label: string) => {
    const night = label === 'De noche';
    const day = label === 'De día' || label === 'De mañana';
    return {
        night,
        day,
        background: night ? '#EEF1FA' : day ? '#FFF6E2' : '#F1F4F8',
        color: night ? '#4B5A93' : day ? '#A66B00' : '#5B6B80',
    };
};

/** El diseño corta en 4 encuentros y el resto va detrás del "Ver N más". */
export const VISIBLE_ENCOUNTERS = 4;

/**
 * Breakpoint del theme de la app (`breakpoints.mobile.max`). El diseño trae dos
 * artboards, 1180px y 390px, y este es el punto donde se pasa de uno al otro:
 * el sidebar de zonas se vuelve una tira horizontal y la grilla baja a 1 columna.
 */
export const mobile = '@media (max-width: 991px)';
