import ArceusIcon from "../../public/assets/games/arceus.png";
import ZAIcon from "../../public/assets/games/za.png";
import ZADlcIcon from "../../public/assets/games/zadlc.png";
// import BDSPIcon from "../../public/assets/games/bdsp.png";
import SWSHIcon from "../../public/assets/games/swsh.png";
import SVIcon from "../../public/assets/games/sv.png";
import LetsgoIcon from "../../public/assets/games/letsgo.png";

const gameKeyToIcon = {
    'arceus': ArceusIcon,
    'sword-shield': SWSHIcon,
    'scarlet-violet': SVIcon,
    'za': ZAIcon,
    'letsgo': LetsgoIcon,
    'za-dlc': ZADlcIcon,
}

export const pokedexToGame: Record<string, keyof typeof gameKeyToIcon> = {
    'lumiose-city': 'za',
    'hyperspace': 'za-dlc',
    'blueberry': 'scarlet-violet',
    'kitakami': 'scarlet-violet',
    'paldea': 'scarlet-violet',
    'hisui': 'arceus',
    'crown-tundra': 'sword-shield',
    'isle-of-armor': 'sword-shield',
    'galar': 'sword-shield',
    'letsgo-kanto': 'letsgo',
}

export type GameKey = keyof typeof gameKeyToIcon;

export const gameToIcon = (game: GameKey) => {
    return gameKeyToIcon[game];
}

export const pokedexEntriesToGames = (pokedexEntry: {
    entryNumber: number,
    pokedex: {
        name: string,
        url: string
    }
}[]) => {
    const games: { entryNumber: number, game: keyof typeof gameKeyToIcon }[] = [];

    for(const entry of pokedexEntry) {
        const game = pokedexToGame[entry.pokedex.name];
        if (!game || games.some((g) => g.game === game)) continue;
        games.push({
            entryNumber: entry.entryNumber,
            game,
        })
    }

    return games;
}
