import {Document, model, Schema} from 'mongoose';

/*
 * La colección de Pokémon GO.
 *
 * El catálogo (pokémon, disfraces y fondos) es uno solo y lo arma la
 * sincronización semanal desde pokemon-go-api y Bulbapedia. Por usuario se
 * guarda únicamente el estado de cada casilla, en `goCollectionStates`, igual
 * que `figureStates` en /pokes.
 */

/** `base` es la especie, `female` su hembra con sprite propio, `regional` una
 *  forma de Alola/Galar/Hisui/Paldea y `form` cualquier otra forma del juego
 *  (Unown, Spinda, Deoxys, estaciones...). */
export type GoPokemonKind = 'base' | 'female' | 'regional' | 'form';

/** La clase del Game Master. Cada especie tiene una sola: un mítico no viene además como legendario. */
export type GoRarity = 'legendary' | 'mythical' | 'ultraBeast';

export interface GoMega {
    key: string;
    name: string;
    image?: string;
    shinyImage?: string;
}

export interface GoPokemon {
    key: string;
    dexNr: number;
    formId: string;
    kind: GoPokemonKind;
    name: string;
    nameEs?: string;
    generation: number;
    region: string;
    types: string[];
    /** `null` en las especies comunes. */
    rarity: GoRarity | null;
    image?: string;
    shinyImage?: string;
    /** Id de PokeAPI (el que usa el resto de la app), si se pudo cruzar. */
    pokemonId?: number;
    /** Cadena evolutiva de PokeAPI: la comparten todos los de la línea. */
    familyId?: number;
    /** Las claves del catálogo a las que evoluciona esta forma (VULPIX_ALOLA → NINETALES_ALOLA), del Game Master. */
    evolvesTo?: string[];
    order: number;
    megas: GoMega[];
    gmax?: { image?: string, shinyImage?: string } | null;
    dynamax: boolean;
    shadow: boolean;
    lucky: boolean;
    active: boolean;
    syncedAt: Date;
}

const GoPokemonSchema = new Schema<GoPokemon & Document>({
    key: {type: String, required: true, unique: true},
    dexNr: {type: Number, required: true, index: true},
    formId: String,
    kind: String,
    name: String,
    nameEs: String,
    generation: Number,
    region: String,
    types: [String],
    rarity: {type: String, default: null},
    image: String,
    shinyImage: String,
    pokemonId: Number,
    familyId: Number,
    evolvesTo: {type: [String], default: undefined},
    order: Number,
    megas: [{_id: false, key: String, name: String, image: String, shinyImage: String}],
    gmax: {type: new Schema({image: String, shinyImage: String}, {_id: false}), default: null},
    dynamax: Boolean,
    shadow: Boolean,
    lucky: Boolean,
    active: {type: Boolean, default: true},
    syncedAt: Date,
});

export const GoPokemonModel = model<GoPokemon & Document>('GoPokemon', GoPokemonSchema, 'goPokemons');

export interface GoCostume {
    /** `<pokemonKey>:<código del Game Master>`. */
    key: string;
    pokemonKey: string;
    dexNr: number;
    code: string;
    name: string;
    image?: string;
    shinyImage?: string;
    order: number;
    /** `gamemaster` (pokemon-go-api) o `bulbapedia` (no está en el Game Master:
     *  sobre todo evoluciones disfrazadas). */
    source?: 'gamemaster' | 'bulbapedia';
    /** El código de Bulbapedia con el que se cruzó (`0001V20`). */
    bulbapediaFile?: string;
    active: boolean;
    syncedAt: Date;
}

const GoCostumeSchema = new Schema<GoCostume & Document>({
    key: {type: String, required: true, unique: true},
    pokemonKey: {type: String, required: true, index: true},
    dexNr: Number,
    code: String,
    name: String,
    image: String,
    shinyImage: String,
    order: Number,
    source: {type: String, default: 'gamemaster'},
    bulbapediaFile: String,
    active: {type: Boolean, default: true},
    syncedAt: Date,
});

export const GoCostumeModel = model<GoCostume & Document>('GoCostume', GoCostumeSchema, 'goCostumes');

export interface GoBackgroundEligible {
    pokemonKey: string;
    /** Si el fondo sale con un disfraz o forma puntual (Pikachu de Willow...). */
    costumeKey?: string;
    label?: string;
    shiny: boolean;
    shadow: boolean;
    dynamax: boolean;
    evolveOnly: boolean;
}

export interface GoBackground {
    key: string;
    name: string;
    kind: 'location' | 'special';
    location?: string;
    period?: string;
    source?: string;
    /** La imagen ya copiada al storage; mientras no se pudo copiar, la de Bulbapedia. */
    image?: string;
    sourceImage?: string;
    imageStored: boolean;
    /** Fracción de abajo de la imagen que es franja negra (ver `detectBottomBand`). */
    cropBottom?: number;
    eligible: GoBackgroundEligible[];
    order: number;
    active: boolean;
    /** Cargado a mano desde el backoffice (no está en Bulbapedia): la sincronización no lo toca. */
    manual?: boolean;
    syncedAt: Date;
}

const GoBackgroundSchema = new Schema<GoBackground & Document>({
    key: {type: String, required: true, unique: true},
    name: String,
    kind: String,
    location: String,
    period: String,
    source: String,
    image: String,
    sourceImage: String,
    imageStored: {type: Boolean, default: false},
    cropBottom: Number,
    eligible: [{
        _id: false,
        pokemonKey: String,
        costumeKey: String,
        label: String,
        shiny: Boolean,
        shadow: Boolean,
        dynamax: Boolean,
        evolveOnly: Boolean,
    }],
    order: Number,
    active: {type: Boolean, default: true},
    manual: {type: Boolean, default: false},
    syncedAt: Date,
});

export const GoBackgroundModel = model<GoBackground & Document>('GoBackground', GoBackgroundSchema, 'goBackgrounds');

/** `owned` = la tengo, `transfer` = en camino (la tengo en otra cuenta). Sin
 *  valor = me falta. */
export type GoSlotStatus = 'owned' | 'transfer';

export interface GoCollectionState {
    userId: string;
    pokemonKey: string;
    /**
     * Una entrada por casilla marcada. Las claves son:
     * `normal`, `shiny`, `hundo`, `lucky`, `xxl`, `xxs`,
     * `gmax`, `dynamax`, `shadow`, `purified` (y las cuatro con `:shiny`),
     * `mega:<KEY>` / `mega:<KEY>:shiny`, `costume:<code>` / `costume:<code>:shiny`,
     * `bg:<key>` / `bg:<key>:shiny`.
     */
    slots: Record<string, GoSlotStatus>;
}

const GoCollectionStateSchema = new Schema<GoCollectionState & Document>({
    userId: {type: String, required: true},
    pokemonKey: {type: String, required: true},
    slots: {type: Schema.Types.Mixed, default: {}},
}, {minimize: false});

GoCollectionStateSchema.index({userId: 1, pokemonKey: 1}, {unique: true});

export const GoCollectionStateModel = model<GoCollectionState & Document>('GoCollectionState', GoCollectionStateSchema, 'goCollectionStates');

export interface GoCatalogSync {
    trigger: 'cron' | 'manual' | 'script';
    status: 'running' | 'success' | 'error';
    startedAt: Date;
    finishedAt?: Date;
    counts?: Record<string, number>;
    warnings?: string[];
    error?: string;
}

const GoCatalogSyncSchema = new Schema<GoCatalogSync & Document>({
    trigger: String,
    status: String,
    startedAt: Date,
    finishedAt: Date,
    counts: Schema.Types.Mixed,
    warnings: [String],
    error: String,
});

export const GoCatalogSyncModel = model<GoCatalogSync & Document>('GoCatalogSync', GoCatalogSyncSchema, 'goCatalogSyncs');

/** Huella de un sprite (ver `goCostume.match.ts`), para no bajarlo de nuevo en
 *  cada sincronización. Sin `fingerprint`: la imagen no existe o no se pudo leer. */
export interface GoImageFingerprint {
    url: string;
    fingerprint?: Buffer;
    createdAt: Date;
}

const GoImageFingerprintSchema = new Schema<GoImageFingerprint & Document>({
    url: {type: String, required: true, unique: true},
    fingerprint: Buffer,
    createdAt: {type: Date, default: Date.now},
});

export const GoImageFingerprintModel = model<GoImageFingerprint & Document>('GoImageFingerprint', GoImageFingerprintSchema, 'goImageFingerprints');

/** Imágenes de Bulbapedia copiadas al storage: Bulbapedia (Cloudflare) no deja
 *  enlazarlas desde el navegador. `url` es la original. */
export interface GoStoredImage {
    url: string;
    storedUrl: string;
    createdAt: Date;
}

const GoStoredImageSchema = new Schema<GoStoredImage & Document>({
    url: {type: String, required: true, unique: true},
    storedUrl: {type: String, required: true},
    createdAt: {type: Date, default: Date.now},
});

export const GoStoredImageModel = model<GoStoredImage & Document>('GoStoredImage', GoStoredImageSchema, 'goStoredImages');
