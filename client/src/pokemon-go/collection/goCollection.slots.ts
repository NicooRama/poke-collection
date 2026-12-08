import {CSSProperties} from 'react';
import {GoBackground, GoCostume, GoPokemon, GoSlotChange, GoSlotStatus} from './goCollection.interface';

/**
 * Cómo pintar la imagen de un fondo en una caja de proporción `ratio`
 * (ancho / alto) sin su franja lisa de abajo (`cropBottom`, la mide la
 * sincronización). Las imágenes son cuadradas.
 */
export const backgroundStyle = (background: Pick<GoBackground, 'image' | 'cropBottom'>, ratio = 1): CSSProperties => {
    if (!background.image) return {};
    const content = 1 - (background.cropBottom || 0);
    const visible = 1 / ratio;
    if (visible <= content) {
        /* Entra a lo ancho: se centra la ventana dentro de la parte útil. */
        const offset = (content - visible) / 2;
        return {
            backgroundImage: `url("${background.image}")`,
            backgroundSize: 'cover',
            backgroundPosition: `center ${visible < 1 ? (offset / (1 - visible)) * 100 : 0}%`,
        };
    }
    /* Hay que agrandarla para que la franja quede fuera, anclada arriba. */
    return {
        backgroundImage: `url("${background.image}")`,
        backgroundSize: `auto ${(100 / content).toFixed(1)}%`,
        backgroundPosition: 'center top',
    };
};

/**
 * Las casillas de cada pokémon. Las claves son las del server (ver
 * `GoCollectionState.slots`): `normal`, `shiny`, `hundo`, `lucky`, `xxl`,
 * `xxs`, `gmax[:shiny]`, `dynamax[:shiny]`, `shadow[:shiny]`,
 * `purified[:shiny]`, `mega:<KEY>`, `costume:<code>[:shiny]`, `bg:<key>[:shiny]`.
 */

/** Cómo se dibuja la casilla encima del sprite. */
export type GoSlotTone = 'shadow' | 'purified' | 'lucky' | 'hundo' | 'xxl' | 'xxs' | 'dynamax' | 'gmax';

export interface GoSlotDef {
    slot: string;
    label: string;
    image?: string;
    shiny?: boolean;
    tone?: GoSlotTone;
    /** El fondo, para las casillas `bg:`. */
    background?: Pick<GoBackground, 'image' | 'cropBottom'>;
}

export interface GoSlotSection {
    id: string;
    title: string;
    slots: GoSlotDef[];
}

/** Lo que el catálogo trae indexado por pokémon, para no recorrer listas en cada tarjeta. */
export interface GoCatalogIndex {
    costumesByPokemon: Record<string, GoCostume[]>;
    backgroundsByPokemon: Record<string, { background: GoBackground, shiny: boolean, image?: string }[]>;
}

export const buildCatalogIndex = (costumes: GoCostume[], backgrounds: GoBackground[]): GoCatalogIndex => {
    const costumesByPokemon: GoCatalogIndex['costumesByPokemon'] = {};
    costumes.forEach(costume => (costumesByPokemon[costume.pokemonKey] ||= []).push(costume));
    const costumeByKey = new Map(costumes.map(costume => [costume.key, costume]));

    const backgroundsByPokemon: GoCatalogIndex['backgroundsByPokemon'] = {};
    backgrounds.forEach(background => {
        const seen = new Set<string>();
        background.eligible.forEach(eligible => {
            /* Un fondo es una casilla por pokémon: si sale con dos disfraces, la casilla es la misma. */
            if (seen.has(eligible.pokemonKey)) return;
            seen.add(eligible.pokemonKey);
            const costume = eligible.costumeKey ? costumeByKey.get(eligible.costumeKey) : undefined;
            (backgroundsByPokemon[eligible.pokemonKey] ||= []).push({
                background,
                shiny: background.eligible.some(item => item.pokemonKey === eligible.pokemonKey && item.shiny),
                image: costume?.image,
            });
        });
    });
    return {costumesByPokemon, backgroundsByPokemon};
};

const pair = (base: string, label: string, pokemon: GoPokemon, tone?: GoSlotTone, images?: { image?: string, shinyImage?: string }): GoSlotDef[] => [
    {slot: base, label, image: images?.image || pokemon.image, tone},
    {slot: `${base}:shiny`, label: `${label} shiny`, image: images?.shinyImage || pokemon.shinyImage, shiny: true, tone},
];

export const slotSections = (pokemon: GoPokemon, index: GoCatalogIndex): GoSlotSection[] => {
    const sections: GoSlotSection[] = [{
        id: 'basic',
        title: 'Básicas',
        slots: [
            {slot: 'normal', label: 'Normal', image: pokemon.image},
            {slot: 'shiny', label: 'Shiny', image: pokemon.shinyImage, shiny: true},
            {slot: 'hundo', label: '100%', image: pokemon.image, tone: 'hundo'},
            ...(pokemon.lucky ? [{slot: 'lucky', label: 'Lucky', image: pokemon.image, tone: 'lucky' as GoSlotTone}] : []),
            {slot: 'xxl', label: 'XXL', image: pokemon.image, tone: 'xxl'},
            {slot: 'xxs', label: 'XXS', image: pokemon.image, tone: 'xxs'},
        ],
    }];

    if (pokemon.megas.length) {
        sections.push({
            id: 'mega',
            title: 'Mega',
            slots: pokemon.megas.map(mega => ({slot: `mega:${mega.key}`, label: mega.name, image: mega.image || pokemon.image})),
        });
    }

    const max = [
        ...(pokemon.dynamax ? pair('dynamax', 'Dynamax', pokemon, 'dynamax') : []),
        ...(pokemon.gmax ? pair('gmax', 'Gigamax', pokemon, 'gmax', pokemon.gmax) : []),
    ];
    if (max.length) sections.push({id: 'max', title: 'Dynamax y Gigamax', slots: max});

    if (pokemon.shadow) {
        sections.push({
            id: 'shadow',
            title: 'Oscuro y purificado',
            slots: [...pair('shadow', 'Oscuro', pokemon, 'shadow'), ...pair('purified', 'Purificado', pokemon, 'purified')],
        });
    }

    const costumes = index.costumesByPokemon[pokemon.key] || [];
    if (costumes.length) {
        sections.push({
            id: 'costume',
            title: 'Disfraces',
            slots: costumes.flatMap(costume => [
                {slot: `costume:${costume.code}`, label: costume.name, image: costume.image || pokemon.image},
                {slot: `costume:${costume.code}:shiny`, label: `${costume.name} shiny`, image: costume.shinyImage || pokemon.shinyImage, shiny: true},
            ]),
        });
    }

    const backgrounds = index.backgroundsByPokemon[pokemon.key] || [];
    if (backgrounds.length) {
        sections.push({
            id: 'background',
            title: 'Fondos',
            slots: backgrounds.flatMap(({background, shiny, image}) => [
                {slot: `bg:${background.key}`, label: background.name, image: image || pokemon.image, background},
                ...(shiny ? [{slot: `bg:${background.key}:shiny`, label: `${background.name} shiny`, image: pokemon.shinyImage, shiny: true, background}] : []),
            ]),
        });
    }

    return sections;
};

export const allSlots = (pokemon: GoPokemon, index: GoCatalogIndex): GoSlotDef[] =>
    slotSections(pokemon, index).flatMap(section => section.slots);

/** Las vistas de "una sola variante": la grilla muestra solo esa casilla de cada pokémon. */
export type GoViewMode = 'all' | 'normal' | 'shiny' | 'hundo' | 'lucky' | 'xxl' | 'xxs' | 'mega'
    | 'gmax' | 'gmax:shiny' | 'dynamax' | 'dynamax:shiny' | 'shadow' | 'shadow:shiny' | 'purified' | 'purified:shiny';

export const VIEW_MODES: { value: GoViewMode, label: string }[] = [
    {value: 'all', label: 'Todas'},
    {value: 'normal', label: 'Normal'},
    {value: 'shiny', label: 'Shiny'},
    {value: 'hundo', label: '100%'},
    {value: 'lucky', label: 'Lucky'},
    {value: 'xxl', label: 'XXL'},
    {value: 'xxs', label: 'XXS'},
    {value: 'mega', label: 'Mega'},
    {value: 'gmax', label: 'Gigamax'},
    {value: 'gmax:shiny', label: 'Gigamax shiny'},
    {value: 'dynamax', label: 'Dynamax'},
    {value: 'dynamax:shiny', label: 'Dynamax shiny'},
    {value: 'shadow', label: 'Oscuro'},
    {value: 'shadow:shiny', label: 'Oscuro shiny'},
    {value: 'purified', label: 'Purificado'},
    {value: 'purified:shiny', label: 'Purificado shiny'},
];

/** Una tarjeta de la grilla: el pokémon entero (vista "Todas") o una casilla suya. */
export interface GoCell {
    id: string;
    pokemon: GoPokemon;
    /** Sin `slot`, la tarjeta es el pokémon con su progreso. */
    slot?: GoSlotDef;
}

/** Las casillas de una vista que tiene ese pokémon (las megas pueden ser varias). */
export const slotsForView = (pokemon: GoPokemon, view: GoViewMode, index: GoCatalogIndex): GoSlotDef[] => {
    const slots = allSlots(pokemon, index);
    if (view === 'mega') return slots.filter(slot => slot.slot.startsWith('mega:'));
    return slots.filter(slot => slot.slot === view);
};

export const NEXT_STATUS: Record<string, GoSlotChange> = {pending: 'owned', owned: 'transfer', transfer: 'pending'};

export const nextStatus = (current?: GoSlotStatus): GoSlotChange => NEXT_STATUS[current || 'pending'];

export const STATUS_LABEL: Record<string, string> = {pending: 'Me falta', owned: 'La tengo', transfer: 'En camino'};

/** pokemon-go-api repite la región: "Rattata de Alola (Alola)" queda "Rattata de Alola". */
export const displayName = (pokemon: GoPokemon) => {
    const name = pokemon.nameEs || pokemon.name;
    const match = name.match(/^(.*) \(([^)]+)\)$/);
    return match && match[1].toLowerCase().includes(match[2].toLowerCase()) ? match[1] : name;
};
