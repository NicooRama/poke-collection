import ArceusIcon from "../../public/assets/games/arceus.png";
import ZAIcon from "../../public/assets/games/za.png";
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
}

const pokedexToGame: Record<string, keyof typeof gameKeyToIcon> = {
    'lumiose-city': 'za',
    'blueberry': 'scarlet-violet',
    'kitakami': 'scarlet-violet',
    'paldea': 'scarlet-violet',
    'hisui': 'arceus',
    'crown-tundra': 'sword-shield',
    'isle-of-armor': 'sword-shield',
    'galar': 'sword-shield',
    'letsgo-kanto': 'letsgo',
}

export const gameToIcon = (game: keyof typeof gameKeyToIcon) => {
    return gameKeyToIcon[game];
}


export const pokedexsToGames = (pokedexs: {name: string, url: string}[]) => {
    return [...new Set(pokedexs.map(pokedex => pokedexToGame[pokedex.name]).filter(s => !!s))];
}