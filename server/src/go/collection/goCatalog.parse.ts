import {GoBackground, GoBackgroundEligible, GoCostume, GoMega, GoPokemon, GoPokemonKind, GoRarity} from "./goCollection.model";

/*
 * Funciones puras que arman el catálogo de GO a partir de las fuentes:
 * el `pokedex.json` de pokemon-go-api (Game Master) y el wikitext de dos
 * páginas de Bulbapedia ("Event Pokémon (GO)" y "Background (GO)").
 * No tocan la red ni la base: así se pueden probar con un fixture.
 */

type Catalog<T> = Omit<T, 'active' | 'syncedAt'>;
export type GoPokemonDraft = Catalog<GoPokemon>;
export type GoCostumeDraft = Catalog<GoCostume>;
export type GoBackgroundDraft = Omit<Catalog<GoBackground>, 'image' | 'imageStored'> & { imageFile?: string };

export interface PokemonContext {
    /** Nombre de PokeAPI → id, para cruzar las formas regionales. */
    pokeApiIdsByName: Map<string, number>;
    /** Ids de PokeAPI con shadow, con dynamax y especies (dexNr) con gigamax, de las tablas de la app. */
    shadowIds: Set<number>;
    dynamaxIds: Set<number>;
    gmaxDexNrs: Set<number>;
    /** Número de pokédex → cadena evolutiva, para `familyId`. */
    chainByDex?: Map<number, number>;
    /** Patrones de Spinda publicados (1 = SPINDA_00), sacados de "Spinda (GO)".
     *  Sin ellos quedan los que tienen imagen. */
    spindaPatterns?: number[];
}

export const SPINDA_DEX = 327;

/** "Spinda (GO)": los patrones publicados, por los sprites de la página
 *  ("Spinda (Pattern 3)"). El Game Master trae veinte, la mayoría sin salir. */
export const parseSpindaPatterns = (wikitext: string): number[] => {
    const patterns = findTemplates(wikitext, 'Spritebox/GO')
        .map(({named}) => Number(named.name?.match(/Pattern (\d+)/)?.[1]))
        .filter(pattern => pattern > 0);
    return [...new Set(patterns)].sort((a, b) => a - b);
};

const REGIONS: Record<string, string> = {ALOLA: 'alola', GALARIAN: 'galar', HISUIAN: 'hisui', PALDEA: 'paldea'};
const REGION_LABELS: Record<string, string> = {alola: 'Alola', galar: 'Galar', hisui: 'Hisui', paldea: 'Paldea'};

/** Formas del Game Master que NO son disfraces: megas, gigamax, la hembra y
 *  la forma "S" (la de los shadow de Apex). */
const NOT_COSTUME_FORMS = new Set(['MEGA', 'MEGA_X', 'MEGA_Y', 'GIGANTAMAX', 'FEMALE', 'S', 'NORMAL']);

/** Los míticos no se pueden intercambiar, así que no pueden ser lucky. Meltan
 *  y Melmetal sí se intercambian. */
const TRADEABLE_MYTHICS = new Set([808, 809]);

const RARITIES: Record<string, GoRarity> = {
    POKEMON_CLASS_LEGENDARY: 'legendary',
    POKEMON_CLASS_MYTHIC: 'mythical',
    POKEMON_CLASS_ULTRA_BEAST: 'ultraBeast',
};

const humanize = (code: string) => code.toLowerCase().split('_').filter(Boolean)
    .map(word => word[0].toUpperCase() + word.slice(1)).join(' ');

const typeOf = (type: any): string | undefined => type?.type?.replace('POKEMON_TYPE_', '').toLowerCase();

const regionOf = (formId: string): string => {
    const found = Object.keys(REGIONS).find(suffix => formId.includes(`_${suffix}`));
    return found ? REGIONS[found] : 'original';
};

/** RAICHU_ALOLA → raichu-alola; MR_MIME_GALARIAN → mr-mime-galar. */
export const toPokeApiName = (formId: string) => {
    let name = formId.toLowerCase().replace(/_/g, '-');
    name = name.replace('-galarian', '-galar').replace('-hisuian', '-hisui')
        .replace(/-paldea-(aqua|blaze|combat)$/, '-paldea-$1-breed');
    return name;
};

/** Normaliza un código de disfraz para cruzar el Game Master (HOLIDAY_2016,
 *  KANTO_2020_NOEVOLVE) con Bulbapedia (Holiday2016, Kanto2020). */
export const normalizeCode = (code: string) => code.toLowerCase().replace(/noevolve/g, '').replace(/[^a-z0-9]/g, '');

/** La imagen de una forma en `assetForms` (sin disfraz ni hembra), por formId o sufijo. */
const assetOf = (assetForms: any[], formId: string, speciesFormId: string) => {
    const suffix = formId.replace(`${speciesFormId}_`, '');
    const found = assetForms.find(form => !form.costume && !form.isFemale && (form.form === formId || form.form === suffix));
    return found?.image ? {image: found.image, shinyImage: found.shinyImage} : undefined;
};

/** SPINDA_04 es el patrón 5. */
const isReleasedSpinda = (form: any, patterns?: number[]) => {
    const pattern = Number(form.formId.replace(/^SPINDA_/, '')) + 1;
    return patterns?.length ? patterns.includes(pattern) : !!form.assets?.image;
};

/** Donde la imagen de la especie en pokemon-go-api no es la forma común. */
const DEFAULT_FORMS: Record<number, string> = {710: 'PUMPKABOO_AVERAGE', 711: 'GOURGEIST_AVERAGE'};

/**
 * Las claves del catálogo a las que lleva cada evolución del Game Master. El
 * destino viene como formId (NINETALES_ALOLA, PERRSERKER_NORMAL): se busca tal
 * cual, sin `_NORMAL` y si no, la tarjeta por defecto de la especie.
 */
const resolveEvolutions = (evolutions: any[] | undefined, keys: Set<string>, defaultKeyById: Map<string, string>): string[] | undefined => {
    if (!Array.isArray(evolutions)) return undefined;
    const result = evolutions.map(evolution => {
        const formId: string = evolution?.formId || '';
        return [formId, formId.replace(/_NORMAL$/, '')].find(candidate => candidate && keys.has(candidate))
            || defaultKeyById.get(evolution?.id);
    }).filter((key): key is string => !!key);
    return [...new Set(result)];
};

export const buildPokemons = (pokedex: any[], context: PokemonContext) => {
    const pokemons: GoPokemonDraft[] = [];
    /** Evoluciones crudas por clave: se resuelven a claves al final, cuando ya están todas. */
    const rawEvolutions = new Map<string, any[]>();
    const defaultKeyById = new Map<string, string>();
    /** La tarjeta que representa a la especie cuando no se aclara la forma
     *  (Bulbapedia escribe "555" para el Darmanitan normal, no el de Galar). */
    const defaultKeyByDex = new Map<number, string>();
    const costumes: GoCostumeDraft[] = [];
    const warnings: string[] = [];

    for (const entry of pokedex) {
        const dexNr: number = entry.dexNr;
        const baseName: string = entry.names?.English || humanize(entry.formId);
        /* `_S` es la forma de los shadow de Apex (Lugia, Ho-Oh, los perros...):
           en el juego es el shadow de la especie, no otra tarjeta. Unown S sí
           es una letra. */
        const assetForms: any[] = entry.assetForms || [];
        /* Unown, Burmy y Wormadam traen la forma con `assets: null`: la imagen
           está en `assetForms`, con `form` igual al formId (UNOWN_A). */
        const regionForms: any[] = Object.values<any>(entry.regionForms || {})
            .map(form => form.assets?.image ? form : {...form, assets: assetOf(assetForms, form.formId, entry.formId) || form.assets})
            .filter(form => !(form.formId.endsWith('_S') && dexNr !== 201))
            .filter(form => dexNr !== SPINDA_DEX || isReleasedSpinda(form, context.spindaPatterns));
        const formSuffixes = new Set(regionForms.map(form => form.formId.replace(`${entry.formId}_`, '')));
        const shadow = context.shadowIds.has(dexNr);
        const dynamax = context.dynamaxIds.has(dexNr);
        const lucky = entry.pokemonClass !== 'POKEMON_CLASS_MYTHIC' || TRADEABLE_MYTHICS.has(dexNr);
        const formIds = new Set(regionForms.map(form => form.formId));
        const gmaxAsset = assetForms.find(form => form.form === 'GIGANTAMAX' && !form.isFemale);
        const hasGmax = entry.hasGigantamaxEvolution || context.gmaxDexNrs.has(dexNr);

        const megas: GoMega[] = Object.values(entry.megaEvolutions || {}).map((mega: any) => ({
            key: mega.id,
            name: mega.names?.English || humanize(mega.id),
            image: mega.assets?.image,
            shinyImage: mega.assets?.shinyImage,
        }));

        const rarity = RARITIES[entry.pokemonClass] || null;
        const common = {dexNr, generation: entry.generation, rarity, lucky, familyId: context.chainByDex?.get(dexNr)};

        /* Una especie sin imagen propia y con formas (Unown) se representa
           solo por sus formas; si la base repite la imagen de una forma
           (Burmy = Burmy planta) también sobra. */
        const baseImage = entry.assets?.image;
        const baseDuplicated = !baseImage || regionForms.some(form => form.assets?.image === baseImage);
        /* Sin tarjeta base, la forma por defecto es la que tiene la imagen de la
           especie (Darmanitan estándar, Zacian heroico, Flabébé roja); si
           ninguna coincide, la primera que no sea regional. */
        const defaultForm = regionForms.find(form => form.formId === DEFAULT_FORMS[dexNr])
            || regionForms.find(form => form.assets?.image === baseImage)
            || regionForms.find(form => regionOf(form.formId) === 'original')
            || regionForms[0];
        const defaultKey: string = !baseDuplicated || regionForms.length === 0 ? entry.id : defaultForm?.formId ?? entry.id;
        defaultKeyByDex.set(dexNr, defaultKey);
        defaultKeyById.set(entry.id, defaultKey);

        if (!baseDuplicated || regionForms.length === 0) {
            rawEvolutions.set(entry.id, entry.evolutions);
            pokemons.push({
                ...common,
                key: entry.id,
                formId: entry.formId,
                kind: 'base',
                name: baseName,
                nameEs: entry.names?.Spanish,
                region: 'original',
                types: [typeOf(entry.primaryType), typeOf(entry.secondaryType)].filter(Boolean) as string[],
                image: baseImage,
                shinyImage: entry.assets?.shinyImage,
                pokemonId: dexNr,
                order: dexNr * 1000,
                megas,
                gmax: hasGmax ? {image: gmaxAsset?.image || baseImage, shinyImage: gmaxAsset?.shinyImage || entry.assets?.shinyImage} : null,
                dynamax,
                shadow,
            });
        }

        /* La hembra con sprite propio (Pikachu con la cola en corazón). Comparte
           todo con el macho salvo mega, gigamax, disfraces y fondos. */
        const female = assetForms.find(form => form.isFemale && !form.form && !form.costume);
        if (female) {
            pokemons.push({
                ...common,
                key: `${entry.id}_FEMALE`,
                formId: entry.formId,
                kind: 'female',
                name: `${baseName} ♀`,
                nameEs: entry.names?.Spanish ? `${entry.names.Spanish} ♀` : undefined,
                region: 'original',
                types: [typeOf(entry.primaryType), typeOf(entry.secondaryType)].filter(Boolean) as string[],
                image: female.image,
                shinyImage: female.shinyImage,
                pokemonId: dexNr,
                order: dexNr * 1000 + 1,
                megas: [],
                gmax: null,
                dynamax,
                shadow,
            });
        }

        regionForms.forEach((form, index) => {
            const region = regionOf(form.formId);
            const pokemonId = context.pokeApiIdsByName.get(toPokeApiName(form.formId));
            const suffix = form.formId.replace(`${entry.formId}_`, '');
            const pattern = dexNr === SPINDA_DEX ? Number(suffix) + 1 : 0;
            const label = region !== 'original' ? REGION_LABELS[region] : pattern ? `Pattern ${pattern}` : humanize(suffix);
            const labelEs = pattern ? `Patrón ${pattern}` : label;
            rawEvolutions.set(form.formId, form.evolutions);
            pokemons.push({
                ...common,
                key: form.formId,
                formId: form.formId,
                kind: (region !== 'original' ? 'regional' : 'form') as GoPokemonKind,
                name: `${form.names?.English || baseName} (${label})`,
                nameEs: form.names?.Spanish ? `${form.names.Spanish} (${labelEs})` : undefined,
                region,
                types: [typeOf(form.primaryType), typeOf(form.secondaryType)].filter(Boolean) as string[],
                image: form.assets?.image,
                shinyImage: form.assets?.shinyImage,
                pokemonId,
                order: dexNr * 1000 + 10 + index,
                megas: Object.values(form.megaEvolutions || {}).map((mega: any) => ({
                    key: mega.id, name: mega.names?.English || humanize(mega.id), image: mega.assets?.image, shinyImage: mega.assets?.shinyImage,
                })),
                /* Toxtricity Amped/Low Key: el gigamax es de la forma, no de la especie. */
                gmax: pokemonId && pokemonId !== dexNr && context.gmaxDexNrs.has(pokemonId)
                    ? {image: form.assets?.image, shinyImage: form.assets?.shinyImage}
                    : (pokemonId === dexNr && hasGmax ? {image: gmaxAsset?.image || form.assets?.image, shinyImage: gmaxAsset?.shinyImage || form.assets?.shinyImage} : null),
                dynamax: pokemonId ? context.dynamaxIds.has(pokemonId) : false,
                shadow: pokemonId ? context.shadowIds.has(pokemonId) : shadow,
            });
        });

        /* Disfraces: lo que el Game Master marca como `costume`, y las formas de
           evento (Pikachu volador, con tiara, de los Worlds...) que no son una
           forma del juego. Se guardan una sola vez aunque exista la hembra. */
        const seen = new Set<string>();
        const baseKey = defaultKey;
        assetForms.forEach((form, index) => {
            const code = form.costume || form.form;
            if (!code || seen.has(code)) return;
            if (!form.costume && (NOT_COSTUME_FORMS.has(form.form) || formSuffixes.has(form.form) || formIds.has(form.form)
                || Object.keys(REGIONS).includes(form.form))) return;
            seen.add(code);
            costumes.push({
                key: `${baseKey}:${code}`,
                pokemonKey: baseKey,
                dexNr,
                code,
                name: humanize(code.replace(/_?NOEVOLVE/, '')),
                image: form.isFemale ? undefined : form.image,
                shinyImage: form.isFemale ? undefined : form.shinyImage,
                order: index,
            });
            /* Si solo vino la versión hembra, usamos su imagen. */
            const added = costumes[costumes.length - 1];
            if (!added.image) {
                added.image = form.image;
                added.shinyImage = form.shinyImage;
            }
        });
    }

    const keys = new Set(pokemons.map(pokemon => pokemon.key));
    for (const pokemon of pokemons) {
        /* La hembra evoluciona igual que el macho. */
        const evolvesTo = resolveEvolutions(rawEvolutions.get(pokemon.kind === 'female' ? pokemon.key.replace(/_FEMALE$/, '') : pokemon.key), keys, defaultKeyById);
        if (evolvesTo) pokemon.evolvesTo = evolvesTo;
    }

    const missing = pokemons.filter(pokemon => pokemon.kind === 'regional' && !pokemon.pokemonId);
    if (missing.length) {
        warnings.push(`Formas regionales sin cruce con PokeAPI: ${missing.map(pokemon => pokemon.key).join(', ')}`);
    }

    return {pokemons, costumes, defaultKeyByDex, warnings};
};

// ---- Wikitext ----

/** Saca un template `{{...}}` respetando los anidados, empezando en `start`. */
const templateEnd = (text: string, start: number) => {
    let depth = 0;
    for (let i = start; i < text.length - 1; i++) {
        if (text[i] === '{' && text[i + 1] === '{') { depth++; i++; continue; }
        if (text[i] === '}' && text[i + 1] === '}') { depth--; i++; if (depth === 0) return i + 1; }
    }
    return text.length;
};

/** Todos los templates de primer nivel con ese nombre, con sus parámetros. */
export const findTemplates = (text: string, name: string) => {
    const found: { positional: string[], named: Record<string, string> }[] = [];
    let index = text.indexOf(`{{${name}|`);
    while (index !== -1) {
        const end = templateEnd(text, index);
        const body = text.slice(index + name.length + 3, end - 2);
        const positional: string[] = [];
        const named: Record<string, string> = {};
        body.split('|').forEach(part => {
            const equals = part.indexOf('=');
            if (equals > 0 && /^[a-z]+$/.test(part.slice(0, equals))) named[part.slice(0, equals)] = part.slice(equals + 1);
            else positional.push(part);
        });
        found.push({positional, named});
        index = text.indexOf(`{{${name}|`, end);
    }
    return found;
};

/** Texto plano desde wikitext: links, templates comunes, refs y html. */
export const stripWiki = (text: string): string => {
    let result = text.replace(/<!--[\s\S]*?(-->|$)/g, '').replace(/<ref[^>]*\/>/g, '').replace(/<ref[\s\S]*?<\/ref>/g, '');
    for (let guard = 0; guard < 20 && result.includes('{{'); guard++) {
        result = result.replace(/\{\{([^{}]*)\}\}/g, (_, inner: string) => {
            const parts = inner.split('|');
            const name = parts[0].trim();
            /* `anchor` es un ancla invisible: "{{anchor|M01 Clones}}[[Clone]]" se ve "Clone". */
            if (name.startsWith('#') || ['tt', 'Shinystar/GO', 'MSP/GO', 'missing image', 'anchor'].includes(name)) return '';
            const values = parts.slice(1).filter(part => !/^[a-z]+=/.test(part));
            /* {{OBP|Detective Pikachu|character}}: el segundo es solo la desambiguación del link. */
            if (name === 'OBP') return values[0] || '';
            return values.length ? values[values.length - 1] : name;
        });
    }
    return result
        .replace(/\[\[File:[^\]]*\]\]/g, '')
        .replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, '$1')
        .replace(/\[https?:\/\/\S+ ([^\]]*)\]/g, '$1')
        .replace(/<br\s*\/?>/g, ' ')
        .replace(/<[^>]+>/g, '')
        .replace(/'''?/g, '')
        .replace(/\s+/g, ' ')
        .trim();
};

/** Separa una tabla wiki en filas y celdas, sacando los `rowspan=N |`. */
const tableRows = (table: string) => table.split(/\n\|-[^\n]*/).slice(1).map(row => {
    const cells: string[] = [];
    /* Lo que sigue al cierre de la tabla (títulos, la tabla siguiente) no es de la fila. */
    let closed = false;
    row.split('\n').forEach(line => {
        if (closed || line.startsWith('|}')) {
            closed = true;
            return;
        }
        if (line.startsWith('|') || line.startsWith('!')) {
            line.slice(1).split(/\s\|\|\s/).forEach(cell => cells.push(cell.replace(/^\s*(?:rowspan|colspan|style)="?[^|]*\|\s?/, '').trim()));
        } else if (cells.length) {
            cells[cells.length - 1] += `\n${line}`;
        }
    });
    return cells;
});

/** Un disfraz de "Event Pokémon (GO)". */
export interface EventCostume {
    dexNr: number;
    /** El sufijo de Bulbapedia (`Visor`, `Jan2020`). */
    code: string;
    /** El código completo (`0002Visor`): el archivo es `GO0002Visor.png` y el shiny `GO0002Visor s.png`. */
    file: string;
    /** El nombre de la fila ("Pikachu visor"). */
    name: string;
}

/**
 * "Event Pokémon (GO)": cada fila es un disfraz, con los sprites de las
 * especies que lo tienen (las que aparecen así y las que se consiguen
 * evolucionando). Trae bastantes más que el Game Master, sobre todo de
 * evoluciones (Ivysaur y Venusaur con visor de Pikachu).
 */
export const parseEventCostumes = (wikitext: string): EventCostume[] => {
    const result = new Map<string, EventCostume>();
    let name = '';
    tableRows(wikitext.replace(/<!--[\s\S]*?(-->|$)/g, '')).forEach(cells => {
        const first = cells.findIndex(cell => cell.includes('{{MSP/GO|'));
        if (first === -1) return;
        /* Las filas que siguen a un `rowspan` no repiten la celda del nombre. */
        if (first > 0) name = stripWiki(cells[first - 1]);
        if (!name) return;
        findTemplates(`${cells[first]}\n${cells[first + 1] || ''}`, 'MSP/GO').forEach(({positional}) => {
            const file = positional.find(part => /^\d{3,4}[A-Za-z]/.test(part))?.trim();
            const match = file?.match(/^(\d{3,4})(\S+)$/);
            if (file && match && !result.has(file)) result.set(file, {dexNr: Number(match[1]), code: match[2], file, name});
        });
    });
    return [...result.values()];
};

/** Abreviaturas de Bulbapedia que no se entienden solas (Pikachu cosplay y con gorra). */
const COSTUME_TOKEN_NAMES: Record<string, string> = {
    Li: 'Libre', Po: 'Pop Star', Ro: 'Rock Star', PhD: 'Ph. D.', Be: 'Belle', Pp: 'Princess',
    O: 'Original', H: 'Hoenn', Si: 'Sinnoh', U: 'Unova', K: 'Kalos', A: 'Alola', P: 'Partner', W: 'World',
};

const costumeTokens = (file: string) => file.replace(/^\d{3,4}/, '').match(/[A-Z]+(?![a-z])|[A-Z]?[a-z]+|\d+/g) || [];

/**
 * Los disfraces de un mismo pokémon con el mismo nombre (los cuatro "World
 * Championships", los "Flying Pikachu") se distinguen con lo que cambia en su
 * código de Bulbapedia: `0025WCS2022` → "World Championships 2022",
 * `0025FlyGreen` → "Flying Pikachu (Green)".
 */
export const disambiguateCostumeNames = <T extends { pokemonKey: string, name?: string, bulbapediaFile?: string }>(costumes: T[]) => {
    const groups = new Map<string, T[]>();
    costumes.filter(costume => costume.name && costume.bulbapediaFile).forEach(costume => {
        const id = `${costume.pokemonKey}|${costume.name}`;
        groups.set(id, [...(groups.get(id) || []), costume]);
    });
    groups.forEach(group => {
        if (group.length < 2) return;
        const tokens = group.map(costume => costumeTokens(costume.bulbapediaFile!));
        const shared = (at: (list: string[], index: number) => string | undefined) => {
            let count = 0;
            while (tokens.every(list => list.length > count && at(list, count) === at(tokens[0], count))) count++;
            return count;
        };
        const head = shared((list, index) => list[index]);
        const tail = shared((list, index) => list[list.length - 1 - index]);
        group.forEach((costume, index) => {
            const middle = tokens[index].slice(head, Math.max(head, tokens[index].length - tail));
            if (!middle.length) return;
            const label = COSTUME_TOKEN_NAMES[middle.join('')] || middle.map(token => COSTUME_TOKEN_NAMES[token] || token).join(' ');
            costume.name = /^\d{4}$/.test(label) ? `${costume.name} ${label}` : `${costume.name} (${label})`;
        });
    });
    return costumes;
};

/** Prefijos de forma en los códigos de disfraz de Bulbapedia: `0710SmHalloween2022`
 *  es el Pumpkaboo chico, `0854ABow` el Sinistea antiguo, `0194PHoliday2026` el
 *  Wooper de Paldea. */
const COSTUME_FORM_PREFIXES: Record<string, string[]> = {
    A: ['ALOLA', 'ANTIQUE'], G: ['GALARIAN'], H: ['HISUIAN'], P: ['PALDEA'],
    Sm: ['SMALL'], La: ['LARGE'], Su: ['SUPER'],
};

/**
 * La forma de un disfraz de Bulbapedia, entre las keys de su especie. Solo si
 * la especie tiene esa forma: en `0010GOFest2026` la G no es Galar porque no
 * hay Caterpie de Galar.
 */
export const costumeFormKey = (code: string, keys: string[]): string | undefined => {
    const prefix = code.match(/^(Sm|La|Su|[AGHP])(?=[A-Z0-9])/)?.[1];
    const forms = prefix ? COSTUME_FORM_PREFIXES[prefix] : undefined;
    return forms && keys.find(key => forms.some(form => key.endsWith(`_${form}`) || key.includes(`_${form}_`)));
};

/** Sufijo del código de Bulbapedia (0026A, 0484O, 0800DM) → sufijo del formId de GO. */
const BULBA_FORM_SUFFIXES: Record<string, string[]> = {
    a: ['ALOLA'], g: ['GALARIAN'], h: ['HISUIAN'], p: ['PALDEA', 'PALDEA_COMBAT'],
    o: ['ORIGIN'], dm: ['DUSK_MANE'], dw: ['DAWN_WINGS'], t: ['THERIAN'], i: ['INCARNATE'],
};

/** Formas cuya letra en Bulbapedia no es la inicial: Genesect va por el color del cartucho. */
const BULBA_FORM_LETTERS: Record<number, Record<string, string>> = {
    649: {R: 'BURN', W: 'CHILL', B: 'DOUSE', Y: 'SHOCK'},
    /* Spinda: 0327 es el patrón 1, 0327B el 2... → SPINDA_00, SPINDA_01... */
    [SPINDA_DEX]: Object.fromEntries('ABCDEFGHIJKLMNOPQRST'.split('').map((letter, index) => [letter, String(index).padStart(2, '0')])),
};

/** Cuántos tokens comparten todas las keys (TAUROS_PALDEA_AQUA, TAUROS → 1). */
const commonPrefixTokens = (keys: string[]) => {
    const split = keys.map(key => key.split('_'));
    let count = 0;
    while (split.every(tokens => tokens.length > count && tokens[count] === split[0][count])) count++;
    return count;
};

const slugify = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export interface BackgroundIndex {
    /** dexNr → keys del catálogo de esa especie (base primero). */
    pokemonKeysByDex: Map<number, string[]>;
    /** dexNr → código normalizado → costume key. */
    costumeKeysByDex: Map<number, Map<string, string>>;
    /** Todas las keys del catálogo, para encontrar la hembra (`<KEY>_FEMALE`). */
    allKeys: Set<string>;
}

const resolveEligible = (code: string, index: BackgroundIndex): { pokemonKey?: string, costumeKey?: string, label?: string } => {
    const match = code.match(/^(\d{3,4})(.*)$/);
    if (!match) return {};
    const dexNr = Number(match[1]);
    const suffix = match[2];
    const keys = index.pokemonKeysByDex.get(dexNr) || [];
    const base = keys[0];
    if (!suffix) return {pokemonKey: base};
    /* Bulbapedia marca la hembra con " f". */
    if (suffix.trim().toLowerCase() === 'f') {
        return index.allKeys.has(`${base}_FEMALE`) ? {pokemonKey: `${base}_FEMALE`} : {pokemonKey: base, label: '♀'};
    }

    const wanted = BULBA_FORM_SUFFIXES[suffix.toLowerCase()];
    /* 555G es DARMANITAN_GALARIAN_STANDARD: la región puede no ir al final. */
    const formKey = wanted && (keys.find(key => wanted.some(part => key.endsWith(`_${part}`)))
        || keys.find(key => wanted.some(part => key.includes(`_${part}_`))));
    if (formKey) return {pokemonKey: formKey};

    const letters = suffix.trim().toUpperCase();
    const byLetter = BULBA_FORM_LETTERS[dexNr]?.[letters];
    const letterKey = byLetter && keys.find(key => key.endsWith(`_${byLetter}`));
    if (letterKey) return {pokemonKey: letterKey};
    /* 849L = Toxtricity Low Key, 386A = Deoxys Attack, 646B = Kyurem Black,
       669Y = Flabébé Yellow, 888C = Zacian Crowned, 128PA = Tauros Paldea Aqua:
       las iniciales de la forma. Solo si hay una sola candidata. */
    if (/^[A-Z]{1,2}$/.test(letters) && keys.length > 1) {
        const prefix = commonPrefixTokens(keys);
        const candidates = keys.filter(key => key.split('_').slice(prefix).map(token => token[0]).join('').startsWith(letters));
        if (candidates.length === 1) return {pokemonKey: candidates[0]};
    }

    const normalized = normalizeCode(suffix);
    const formByName = keys.find(key => normalizeCode(key.split('_').slice(1).join('_')) === normalized);
    if (formByName) return {pokemonKey: formByName};

    const costumeKey = index.costumeKeysByDex.get(dexNr)?.get(normalized);
    if (costumeKey) return {pokemonKey: costumeKey.split(':')[0], costumeKey};

    return {pokemonKey: base, label: suffix};
};

/** "Background (GO)": fondos de ubicación y especiales con sus elegibles. */
const MONTHS = 'January|February|March|April|May|June|July|August|September|October|November|December';

/** Una celda de período: "June 23–27, 2025", "February 21–23, 2025 (ticketed) ...", "Anytime". */
export const isPeriod = (text: string) =>
    /^anytime$/i.test(text) || new RegExp(`^(${MONTHS}) \\d{1,2}`).test(text);

export const parseBackgrounds = (rawWikitext: string, index: BackgroundIndex) => {
    /* Los comentarios HTML cruzan celdas: se sacan antes de partir la tabla. */
    const wikitext = rawWikitext.replace(/<!--[\s\S]*?-->/g, '');
    const backgrounds: GoBackgroundDraft[] = [];
    const warnings: string[] = [];
    /*
     * Las secciones se buscan por título, sin importar el nivel ni los
     * espacios: antes eran "===Locations===" y "===Special===", ahora
     * "== List of Location Backgrounds ==" (con una subsección y tabla por tipo
     * de evento) y "== List of Special Backgrounds ==".
     */
    const heading = (title: string) => {
        const match = new RegExp(`^=+\\s*(?:${title})\\s*=+\\s*$`, 'im').exec(wikitext);
        return match ? match.index : -1;
    };
    const locations = heading('Locations|List of Location Backgrounds');
    const special = heading('Special|List of Special Backgrounds');
    const trivia = heading('Trivia');
    const sections: [GoBackground['kind'], string, number, number][] = [
        ['location', 'Locations', locations, special],
        ['special', 'Special', special, trivia],
    ];

    for (const [kind, from, start, end] of sections) {
        if (start === -1 || end === -1 || end < start) {
            warnings.push(`No se encontró la sección ${from} en Background (GO)`);
            continue;
        }
        let previous: GoBackgroundDraft | undefined;
        /*
         * Los pokémon de una celda. Si uno ya estaba (otra fila del mismo
         * fondo), se suman sus datos: basta con que alguna fila diga shiny.
         */
        const addEligible = (eligible: GoBackgroundEligible[], cell: string, backgroundName: string) => {
            const unmatched: string[] = [];
            findTemplates(cell, 'MSP/GO').forEach(({positional, named}) => {
                const code = positional.find(part => /^\d{3,4}/.test(part));
                if (!code) return;
                const resolved = resolveEligible(code, index);
                if (!resolved.pokemonKey) { unmatched.push(code); return; }
                const item: GoBackgroundEligible = {
                    pokemonKey: resolved.pokemonKey,
                    costumeKey: resolved.costumeKey,
                    label: resolved.label,
                    shiny: named.shiny === 'yes',
                    shadow: named.shadow === 'yes',
                    dynamax: named.dynamax === 'yes',
                    evolveOnly: named.how === 'evolve',
                };
                const existing = eligible.find(other => other.pokemonKey === item.pokemonKey && other.costumeKey === item.costumeKey && other.label === item.label);
                if (!existing) { eligible.push(item); return; }
                existing.shiny ||= item.shiny;
                existing.shadow ||= item.shadow;
                existing.dynamax ||= item.dynamax;
                existing.evolveOnly &&= item.evolveOnly;
            });
            if (unmatched.length) warnings.push(`Fondo ${backgroundName}: pokémon sin cruce ${unmatched.join(', ')}`);
        };

        tableRows(wikitext.slice(start, end)).forEach(cells => {
            const file = cells[0]?.match(/\[\[File:(GO [^|\]]*background[^|\]]*)/);
            if (!file) {
                if (!previous || cells.length < 2) return;
                /*
                 * Fila de continuación (rowspan). Si el fondo tiene varios grupos
                 * de pokémon (Ancients Recovered: Regigigas y después los demás
                 * regis), la fila trae los suyos adelante:
                 * [pokémon, garantizado, fuente, período?]. Si no:
                 * [garantizado, fuente, período?].
                 */
                const hasPokemon = cells[0].includes('{{MSP/GO');
                if (hasPokemon) addEligible(previous.eligible, cells[0], previous.name);
                /*
                 * El resto no tiene posición fija: con rowspan/colspan las
                 * columnas que vienen de arriba no se repiten. Se clasifica cada
                 * celda por lo que dice: Sí/No (garantizado) se descarta, una
                 * fecha va al período y lo demás es la fuente.
                 */
                const join = (current: string | undefined, extra: string) =>
                    extra && !current?.includes(extra) ? [current, extra].filter(Boolean).join(' · ') : current;
                (hasPokemon ? cells.slice(1) : cells).map(cell => stripWiki(cell)).forEach(text => {
                    if (!text || /^(yes|no)$/i.test(text)) return;
                    if (isPeriod(text)) previous!.period = join(previous!.period, text);
                    else previous!.source = join(previous!.source, text);
                });
                return;
            }
            /* Algunos nombres son templates sin texto útil ({{aniseries|HZ}}): ahí
               sirve más el nombre del archivo ("GO Horizons background.png"). */
            const cellName = stripWiki(cells[1] || '');
            const fileName = file[1].replace(/^GO | background.*$/g, '').trim();
            const name = cellName.length > 3 ? cellName : fileName;
            const eligible: GoBackgroundEligible[] = [];
            addEligible(eligible, cells[2] || '', name);

            const period = cells.length >= 6 ? stripWiki(cells[5]) : previous?.period;
            const draft: GoBackgroundDraft = {
                key: `${kind}-${slugify(name)}`,
                name,
                kind,
                location: kind === 'location' ? name : undefined,
                period,
                source: cells[4] ? stripWiki(cells[4]) : undefined,
                imageFile: file[1].trim(),
                eligible,
                order: backgrounds.length,
            };
            /* El mismo fondo en dos filas (Ultra Wormhole) se junta. */
            const existing = backgrounds.find(background => background.key === draft.key);
            if (existing) {
                draft.eligible.forEach(item => existing.eligible.push(item));
                previous = existing;
                return;
            }
            backgrounds.push(draft);
            previous = draft;
        });
    }

    return {backgrounds, warnings};
};

/**
 * Bulbapedia marca el shiny solo en la forma que sale con el fondo (Bulbasaur
 * `shiny=yes`); sus evoluciones vienen como `how=evolve` sin el dato. Pero
 * evolucionar un shiny con fondo conserva las dos cosas: la evolución hereda el
 * shiny de cualquier pokémon de su familia que en ese fondo pueda salir shiny.
 */
export const inheritEvolutionShiny = (backgrounds: { eligible: GoBackgroundEligible[] }[], familyOf: (pokemonKey: string) => number | undefined) => {
    let inherited = 0;
    backgrounds.forEach(background => {
        const shinyFamilies = new Set(background.eligible
            .filter(item => item.shiny && !item.evolveOnly)
            .map(item => familyOf(item.pokemonKey))
            .filter(family => family !== undefined));
        background.eligible.forEach(item => {
            if (!item.evolveOnly || item.shiny) return;
            const family = familyOf(item.pokemonKey);
            if (family !== undefined && shinyFamilies.has(family)) {
                item.shiny = true;
                inherited++;
            }
        });
    });
    return inherited;
};
