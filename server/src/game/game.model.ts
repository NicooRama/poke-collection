import {Document, model, Schema} from 'mongoose';
import {Game, GameDexEntry, GameProgress} from "./game.interface";

const GameVersionSchema: Schema = new Schema({
    key: String,
    name: String,
}, {_id: false});

export const GameSchema: Schema = new Schema({
    versionGroup: {type: String, required: true, unique: true, index: true},
    versions: [GameVersionSchema],
    pokedex: String,
    pokedexName: String,
    generation: Number,
    order: Number,
    entryCount: Number,
    encounterCount: Number,
    lastSyncedAt: Date,
}, {timestamps: true});

export const GameModel = model<Game & Document>('Game', GameSchema, 'games');

const GameEncounterSchema: Schema = new Schema({
    version: String,
    location: String,
    locationSlug: String,
    method: String,
    minLevel: Number,
    maxLevel: Number,
    chance: Number,
    conditions: [String],
}, {_id: false});

const GameEvolutionSourceSchema: Schema = new Schema({
    fromPokemonId: Number,
    fromPokemonName: String,
    trigger: String,
    minLevel: Number,
    item: String,
    heldItem: String,
    timeOfDay: String,
    location: String,
    minHappiness: Number,
    minAffection: Number,
    minBeauty: Number,
    knownMove: String,
    knownMoveType: String,
    tradeSpecies: String,
    gender: Number,
    needsOverworldRain: Boolean,
    needsSpecialRock: Boolean,
    minSteps: Number,
    turnUpsideDown: Boolean,
    fromVersionGroup: String,
}, {_id: false});

export const GameDexEntrySchema: Schema = new Schema({
    versionGroup: {type: String, required: true, index: true},
    pokedex: String,
    entryNumber: Number,
    pokemonId: Number,
    pokemonName: String,
    image: {
        normal: String,
        shiny: String,
    },
    encounters: [GameEncounterSchema],
    evolvesFrom: {type: GameEvolutionSourceSchema, default: null},
}, {timestamps: true});

// El listado siempre se pide completo y ordenado por numero de pokedex.
GameDexEntrySchema.index({versionGroup: 1, entryNumber: 1});
GameDexEntrySchema.index({versionGroup: 1, pokemonId: 1}, {unique: true});

export const GameDexEntryModel = model<GameDexEntry & Document>('GameDexEntry', GameDexEntrySchema, 'gameDexEntries');

export const GameProgressSchema: Schema = new Schema({
    userId: {type: String, required: true, index: true},
    version: {type: String, required: true},
    pokemonId: {type: Number, required: true},
    caught: {type: Boolean, default: false},
}, {timestamps: true});

GameProgressSchema.index({userId: 1, version: 1, pokemonId: 1}, {unique: true});

export const GameProgressModel = model<GameProgress & Document>('GameProgress', GameProgressSchema, 'gameProgress');
