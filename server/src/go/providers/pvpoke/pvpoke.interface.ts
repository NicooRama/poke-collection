export interface GameMaster {
    shawdowPokemon: string[]; //_alolan | _galarian | _paldean | _hisuian
}

export enum PvpokeRegion {
    alola = 'alolan',
    galar = 'galarian',
    paldea = 'paldean',
    hisui = 'hisuian',
}

interface PvpokeMatchup {
    opponent: PvpokeSpecieId; //speciesId
    rating: number;
}

interface PvpokeCounter {
    opponent: PvpokeSpecieId; //speciesId
    rating: number;
}

interface PvpokeMove {
    moveId: string;
    uses: number | null;
}

interface PvpokeMoves {
    fastMoves: PvpokeMove[];
    chargedMoves: PvpokeMove[];
}

interface PvpokeStats {
    product: number;
    atk: number;
    def: number;
    hp: number;
}

export type PvpokeSpecieId = string; //annihilape, whiscash_shadow

//https://pvpoke.com/data/rankings/all/overall/rankings-1500.json?v=1.31.10.4
interface PvpokePokemon {
    speciesId: PvpokeSpecieId;
    speciesName: string;
    rating: number;
    matchups: PvpokeMatchup[];
    counters: PvpokeCounter[];
    moves: PvpokeMoves;
    moveset: string[];
    score: number; // el ranking sale por el score
    scores: number[];
    stats: PvpokeStats;
}
