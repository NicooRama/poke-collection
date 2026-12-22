import {PNG} from 'pngjs';
import {normalizeCode} from './goCatalog.parse';

/*
 * Cruce de los disfraces del Game Master (pokemon-go-api) con los de
 * Bulbapedia ("Event Pokémon (GO)"). Los dos nombran distinto al mismo
 * disfraz (Bulbasaur `SPRING_2020_NOEVOLVE` es `0001V20`, el visor de
 * Pikachu), así que además del código se comparan los sprites.
 *
 * Funciones puras: las imágenes ya llegan como huellas.
 */

const GRID = 16;

/**
 * Huella de un sprite: se recorta al contorno de lo no transparente y se
 * reduce a una grilla de 16×16 con el color medio y la cobertura de cada
 * celda. Recortar hace que no importe el margen ni el tamaño de la imagen.
 */
export const fingerprint = (buffer: Buffer): Float32Array | undefined => {
    let png: PNG;
    try {
        png = PNG.sync.read(buffer);
    } catch {
        return undefined;
    }
    const {width, height, data} = png;
    let x0 = width, y0 = height, x1 = -1, y1 = -1;
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            if (data[(y * width + x) * 4 + 3] > 32) {
                x0 = Math.min(x0, x);
                x1 = Math.max(x1, x);
                y0 = Math.min(y0, y);
                y1 = Math.max(y1, y);
            }
        }
    }
    if (x1 < 0) return undefined;
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const cells = new Float32Array(GRID * GRID * 4);
    for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
            const i = (y * width + x) * 4;
            const alpha = data[i + 3] / 255;
            const cell = (Math.min(GRID - 1, Math.floor((y - y0) * GRID / h)) * GRID + Math.min(GRID - 1, Math.floor((x - x0) * GRID / w))) * 4;
            cells[cell] += data[i] * alpha;
            cells[cell + 1] += data[i + 1] * alpha;
            cells[cell + 2] += data[i + 2] * alpha;
            cells[cell + 3] += alpha;
        }
    }
    const pixelsPerCell = (w * h) / (GRID * GRID);
    for (let cell = 0; cell < GRID * GRID; cell++) {
        const coverage = cells[cell * 4 + 3];
        for (let channel = 0; channel < 3; channel++) {
            cells[cell * 4 + channel] = coverage ? cells[cell * 4 + channel] / coverage / 255 : 0;
        }
        cells[cell * 4 + 3] = coverage / pixelsPerCell;
    }
    return cells;
};

export const fingerprintToBuffer = (value: Float32Array) => Buffer.from(value.buffer, value.byteOffset, value.byteLength);
export const bufferToFingerprint = (buffer: Buffer) =>
    new Float32Array(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength));

/** Diferencia media por canal, de 0 (iguales) a 1. */
export const fingerprintDistance = (a: Float32Array, b: Float32Array) => {
    let sum = 0;
    for (let i = 0; i < a.length; i++) sum += Math.abs(a[i] - b[i]);
    return sum / a.length;
};

/*
 * Umbrales medidos con Bulbasaur, Charmander y Pikachu: el mismo disfraz da
 * menos de ~0.055 y uno distinto de la misma especie, más de ~0.1. Las
 * variantes casi iguales (los Pikachu con gemas, monóculos de colores o
 * remeras) dan ~0.01-0.03 entre sí: por eso se empareja de a uno, de la más
 * parecida a la menos, y no cada una con su más cercana.
 */
const SAME = 0.06;
/** Para lo que sobra en la especie después de lo anterior: el visor de
 *  Bulbasaur da 0.088 contra el `SPRING_2020` del Game Master. */
const LEFTOVER = 0.11;
/** Si además los dos códigos dicen el mismo año: Croagunk `FALL_2020` y
 *  `Fashion2020` dan 0.138. */
const SAME_YEAR = 0.16;
/** La huella no ve el tamaño (recorta al contorno): los cuatro Pumpkaboo
 *  disfrazados dan casi igual. Se prefiere el de la misma forma. */
const OTHER_FORM_PENALTY = 0.05;

/** Los dos códigos empiezan con el mismo evento y año (`GOTOUR_2025_B` y
 *  `GoTour2025Nate`): en Pikachu los gorritos se parecen tanto que la imagen
 *  sola no alcanza para distinguirlos. */
const SAME_EVENT_BONUS = 0.03;

/** Disfraces del Game Master que nunca salieron y se parecen a otros: Pikachu
 *  `PI` es otra gorra de detective, y por imagen se quedaba con la corona Luna. */
const UNRELEASED_GM_CODES = new Set(['PI']);

const yearOf = (code: string) => code.match(/(?:19|20)\d{2}/)?.[0];

const sameEvent = (a: string, b: string) => {
    const x = normalizeCode(a), y = normalizeCode(b);
    let length = 0;
    while (length < x.length && x[length] === y[length]) length++;
    return /(?:19|20)\d{2}/.test(x.slice(0, length));
};

export interface MatchableGm {
    key: string;
    pokemonKey: string;
    dexNr: number;
    code: string;
    image?: string;
}

export interface MatchableEvent {
    file: string;
    pokemonKey?: string;
    dexNr: number;
    code: string;
    image?: string;
}

/**
 * Qué disfraz de Bulbapedia es cuál del Game Master: `file` → `key`.
 *
 * 1. Mismo código (`JAN_2020_NOEVOLVE` = `Jan2020`).
 * 2. Por imagen, en la misma especie, de a pares y del más parecido al menos,
 *    mientras la distancia sea menor a `SAME`.
 * 3. Lo que sobró en cada lado, con el umbral más flojo `LEFTOVER`, o
 *    `SAME_YEAR` si los dos códigos tienen el mismo año.
 *
 * Lo de Bulbapedia que no cruza es un disfraz que el Game Master no tiene.
 */
export const matchCostumes = (gm: MatchableGm[], events: MatchableEvent[], fingerprints: Map<string, Float32Array>) => {
    const matches = new Map<string, string>();
    const usedGm = new Set<string>();

    events.forEach(event => {
        const found = gm.find(item => !usedGm.has(item.key) && item.dexNr === event.dexNr && normalizeCode(item.code) === normalizeCode(event.code));
        if (found) {
            matches.set(event.file, found.key);
            usedGm.add(found.key);
        }
    });

    const pairs: { file: string, key: string, distance: number, sameYear: boolean }[] = [];
    events.forEach(event => {
        const eventPrint = event.image && fingerprints.get(event.image);
        if (!eventPrint || matches.has(event.file)) return;
        gm.forEach(item => {
            const gmPrint = item.image && fingerprints.get(item.image);
            if (gmPrint && item.dexNr === event.dexNr && !usedGm.has(item.key) && !UNRELEASED_GM_CODES.has(item.code)) {
                const penalty = (event.pokemonKey && event.pokemonKey !== item.pokemonKey ? OTHER_FORM_PENALTY : 0)
                    - (sameEvent(event.code, item.code) ? SAME_EVENT_BONUS : 0);
                const year = yearOf(event.code);
                pairs.push({
                    file: event.file,
                    key: item.key,
                    distance: fingerprintDistance(eventPrint, gmPrint) + penalty,
                    sameYear: !!year && year === yearOf(item.code),
                });
            }
        });
    });
    pairs.sort((a, b) => a.distance - b.distance);
    const passes: ((pair: typeof pairs[number]) => boolean)[] = [
        pair => pair.distance < SAME,
        pair => pair.distance < LEFTOVER,
        pair => pair.sameYear && pair.distance < SAME_YEAR,
    ];
    passes.forEach(accept => pairs.forEach(pair => {
        if (accept(pair) && !matches.has(pair.file) && !usedGm.has(pair.key)) {
            matches.set(pair.file, pair.key);
            usedGm.add(pair.key);
        }
    }));

    return matches;
};
