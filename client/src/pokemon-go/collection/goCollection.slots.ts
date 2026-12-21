import {CSSProperties} from 'react';
import {GoBackground, GoCostume, GoPokemon, GoSlotChange, GoSlotStatus, GoStatesMap} from './goCollection.interface';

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
 * `purified[:shiny]`, `mega:<KEY>[:shiny]`, `costume:<code>[:shiny]`, `bg:<key>[:shiny]`.
 */

/** Cómo se dibuja la casilla encima del sprite. */
export type GoSlotTone = 'shadow' | 'purified' | 'lucky' | 'hundo' | 'xxl' | 'xxs' | 'dynamax' | 'gmax';

export interface GoSlotDef {
    slot: string;
    /** Dónde se guarda el estado: la especie, o `<KEY>_FEMALE` en las casillas de la hembra. */
    pokemonKey: string;
    label: string;
    /** Casilla de la hembra, en las especies que se ven distinto según el género. */
    female?: boolean;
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
    /** La hembra (`kind: 'female'`) de cada especie que la tiene, por key del macho. */
    femaleByPokemon: Record<string, GoPokemon>;
    costumesByPokemon: Record<string, GoCostume[]>;
    backgroundsByPokemon: Record<string, { background: GoBackground, shiny: boolean, image?: string }[]>;
}

export const buildCatalogIndex = (pokemons: GoPokemon[], costumes: GoCostume[], backgrounds: GoBackground[]): GoCatalogIndex => {
    const femaleByPokemon: GoCatalogIndex['femaleByPokemon'] = {};
    pokemons.filter(pokemon => pokemon.kind === 'female')
        .forEach(pokemon => femaleByPokemon[pokemon.key.replace(/_FEMALE$/, '')] = pokemon);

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
    /* Bulbapedia casi siempre lista la especie sin género, pero en el juego el
       fondo sale con cualquiera de los dos: macho y hembra comparten fondos. */
    Object.entries(femaleByPokemon).forEach(([maleKey, female]) => {
        const merged = new Map<string, GoCatalogIndex['backgroundsByPokemon'][string][number]>();
        [...(backgroundsByPokemon[maleKey] || []), ...(backgroundsByPokemon[female.key] || [])].forEach(item => {
            const previous = merged.get(item.background.key);
            merged.set(item.background.key, previous
                ? {...previous, shiny: previous.shiny || item.shiny, image: previous.image || item.image}
                : item);
        });
        if (!merged.size) return;
        backgroundsByPokemon[maleKey] = [...merged.values()];
        backgroundsByPokemon[female.key] = [...merged.values()];
    });

    return {femaleByPokemon, costumesByPokemon, backgroundsByPokemon};
};

const pair = (base: string, label: string, pokemon: GoPokemon, tone?: GoSlotTone, images?: { image?: string, shinyImage?: string }): GoSlotDef[] => [
    {slot: base, pokemonKey: pokemon.key, label, image: images?.image || pokemon.image, tone},
    {slot: `${base}:shiny`, pokemonKey: pokemon.key, label: `${label} shiny`, image: images?.shinyImage || pokemon.shinyImage, shiny: true, tone},
];

/** Las casillas que se marcan aparte para la hembra. */
const GENDERED_SLOTS = new Set(['normal', 'shiny', 'hundo', 'lucky', 'dynamax', 'dynamax:shiny', 'shadow', 'shadow:shiny', 'purified', 'purified:shiny']);

/**
 * Si la especie tiene hembra con sprite propio, cada casilla con género queda
 * en dos: la del macho (♂) y al lado la de la hembra (♀), que guarda su
 * estado en `<KEY>_FEMALE`.
 */
const withFemale = (slots: GoSlotDef[], female?: GoPokemon): GoSlotDef[] => {
    if (!female) return slots;
    return slots.flatMap(slot => {
        if (!GENDERED_SLOTS.has(slot.slot)) return [slot];
        return [
            {...slot, label: `${slot.label} ♂`},
            {
                ...slot,
                pokemonKey: female.key,
                label: `${slot.label} ♀`,
                image: (slot.shiny ? female.shinyImage : female.image) || slot.image,
                female: true,
            },
        ];
    });
};

export const slotSections = (pokemon: GoPokemon, index: GoCatalogIndex): GoSlotSection[] => {
    const female = index.femaleByPokemon[pokemon.key];
    const sections: GoSlotSection[] = [{
        id: 'basic',
        title: 'Básicas',
        slots: withFemale([
            {slot: 'normal', pokemonKey: pokemon.key, label: 'Normal', image: pokemon.image},
            {slot: 'shiny', pokemonKey: pokemon.key, label: 'Shiny', image: pokemon.shinyImage, shiny: true},
            {slot: 'hundo', pokemonKey: pokemon.key, label: '100%', image: pokemon.image, tone: 'hundo'},
            ...(pokemon.lucky ? [{slot: 'lucky', pokemonKey: pokemon.key, label: 'Lucky', image: pokemon.image, tone: 'lucky' as GoSlotTone}] : []),
            {slot: 'xxl', pokemonKey: pokemon.key, label: 'XXL', image: pokemon.image, tone: 'xxl'},
            {slot: 'xxs', pokemonKey: pokemon.key, label: 'XXS', image: pokemon.image, tone: 'xxs'},
        ], female),
    }];

    if (pokemon.megas.length) {
        sections.push({
            id: 'mega',
            title: 'Mega',
            slots: pokemon.megas.flatMap(mega => [
                {slot: `mega:${mega.key}`, pokemonKey: pokemon.key, label: mega.name, image: mega.image || pokemon.image},
                {slot: `mega:${mega.key}:shiny`, pokemonKey: pokemon.key, label: `${mega.name} shiny`, image: mega.shinyImage || pokemon.shinyImage, shiny: true},
            ]),
        });
    }

    const max = [
        ...(pokemon.dynamax ? withFemale(pair('dynamax', 'Dynamax', pokemon, 'dynamax'), female) : []),
        ...(pokemon.gmax ? pair('gmax', 'Gigamax', pokemon, 'gmax', pokemon.gmax) : []),
    ];
    if (max.length) sections.push({id: 'max', title: 'Dynamax y Gigamax', slots: max});

    if (pokemon.shadow) {
        sections.push({
            id: 'shadow',
            title: 'Oscuro y purificado',
            slots: withFemale([...pair('shadow', 'Oscuro', pokemon, 'shadow'), ...pair('purified', 'Purificado', pokemon, 'purified')], female),
        });
    }

    const costumes = index.costumesByPokemon[pokemon.key] || [];
    if (costumes.length) {
        sections.push({
            id: 'costume',
            title: 'Disfraces',
            slots: costumes.flatMap(costume => [
                {slot: `costume:${costume.code}`, pokemonKey: pokemon.key, label: costume.name, image: costume.image || pokemon.image},
                {slot: `costume:${costume.code}:shiny`, pokemonKey: pokemon.key, label: `${costume.name} shiny`, image: costume.shinyImage || pokemon.shinyImage, shiny: true},
            ]),
        });
    }

    /* Bulbapedia lista algunos fondos para la hembra: van en la misma sección. */
    const backgroundSlots = (owner: GoPokemon, isFemale: boolean): GoSlotDef[] =>
        (index.backgroundsByPokemon[owner.key] || []).flatMap(({background, shiny, image}) => {
            const suffix = isFemale ? ' ♀' : female ? ' ♂' : '';
            return [
                {slot: `bg:${background.key}`, pokemonKey: owner.key, label: `${background.name}${suffix}`, image: (isFemale ? undefined : image) || owner.image, background, female: isFemale || undefined},
                ...(shiny ? [{slot: `bg:${background.key}:shiny`, pokemonKey: owner.key, label: `${background.name} shiny${suffix}`, image: owner.shinyImage, shiny: true, background, female: isFemale || undefined}] : []),
            ];
        });
    const backgrounds = [...backgroundSlots(pokemon, false), ...(female ? backgroundSlots(female, true) : [])];
    if (backgrounds.length) sections.push({id: 'background', title: 'Fondos', slots: backgrounds});

    return sections;
};

export const allSlots = (pokemon: GoPokemon, index: GoCatalogIndex): GoSlotDef[] =>
    slotSections(pokemon, index).flatMap(section => section.slots);

/** Las vistas de "una sola variante": la grilla muestra solo esa casilla de cada pokémon. */
export type GoViewMode = 'all' | 'normal' | 'shiny' | 'hundo' | 'lucky' | 'xxl' | 'xxs' | 'mega' | 'mega:shiny'
    | 'gmax' | 'gmax:shiny' | 'dynamax' | 'dynamax:shiny' | 'shadow' | 'shadow:shiny' | 'purified' | 'purified:shiny'
    | 'costume' | 'costume:shiny';

export const VIEW_MODES: { value: GoViewMode, label: string }[] = [
    {value: 'all', label: 'Todas'},
    {value: 'normal', label: 'Normal'},
    {value: 'shiny', label: 'Shiny'},
    {value: 'hundo', label: '100%'},
    {value: 'lucky', label: 'Lucky'},
    {value: 'xxl', label: 'XXL'},
    {value: 'xxs', label: 'XXS'},
    {value: 'mega', label: 'Mega'},
    {value: 'mega:shiny', label: 'Mega shiny'},
    {value: 'gmax', label: 'Gigamax'},
    {value: 'gmax:shiny', label: 'Gigamax shiny'},
    {value: 'dynamax', label: 'Dynamax'},
    {value: 'dynamax:shiny', label: 'Dynamax shiny'},
    {value: 'shadow', label: 'Oscuro'},
    {value: 'shadow:shiny', label: 'Oscuro shiny'},
    {value: 'purified', label: 'Purificado'},
    {value: 'purified:shiny', label: 'Purificado shiny'},
    {value: 'costume', label: 'Disfraces'},
    {value: 'costume:shiny', label: 'Disfraces shiny'},
];

/** Una tarjeta de la grilla: el pokémon entero (vista "Todas") o una casilla suya. */
export interface GoCell {
    id: string;
    pokemon: GoPokemon;
    /** Sin `slot`, la tarjeta es el pokémon con su progreso. */
    slot?: GoSlotDef;
}

/** Las casillas de una vista que tiene ese pokémon (las megas y los disfraces
 *  pueden ser varios: una tarjeta por cada uno). */
export const slotsForView = (pokemon: GoPokemon, view: GoViewMode, index: GoCatalogIndex): GoSlotDef[] => {
    const slots = allSlots(pokemon, index);
    if (view === 'mega') return slots.filter(slot => slot.slot.startsWith('mega:') && !slot.shiny);
    if (view === 'mega:shiny') return slots.filter(slot => slot.slot.startsWith('mega:') && slot.shiny);
    if (view === 'costume') return slots.filter(slot => slot.slot.startsWith('costume:') && !slot.shiny);
    if (view === 'costume:shiny') return slots.filter(slot => slot.slot.startsWith('costume:') && slot.shiny);
    return slots.filter(slot => slot.slot === view);
};

/** Clave única de una casilla (la de la hembra comparte `slot` con la del macho). */
export const slotId = (slot: GoSlotDef) => `${slot.pokemonKey}/${slot.slot}`;

export const slotStatus = (states: GoStatesMap, slot: GoSlotDef): GoSlotStatus | undefined => states[slot.pokemonKey]?.[slot.slot];

export const NEXT_STATUS: Record<string, GoSlotChange> = {pending: 'owned', owned: 'transfer', transfer: 'pending'};

export const nextStatus = (current?: GoSlotStatus): GoSlotChange => NEXT_STATUS[current || 'pending'];

export const STATUS_LABEL: Record<string, string> = {pending: 'Me falta', owned: 'La tengo', transfer: 'En camino'};

/** pokemon-go-api repite la región: "Rattata de Alola (Alola)" queda "Rattata de Alola". */
export const displayName = (pokemon: GoPokemon) => {
    const name = pokemon.nameEs || pokemon.name;
    const match = name.match(/^(.*) \(([^)]+)\)$/);
    return match && match[1].toLowerCase().includes(match[2].toLowerCase()) ? match[1] : name;
};
