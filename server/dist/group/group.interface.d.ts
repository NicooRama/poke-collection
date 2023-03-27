import { Provider } from "../provider/provider.interface";
export interface Group {
    order: number;
    userId: string;
    pokemons: {
        name: string;
        image: string;
        isBootLeg: boolean;
        isOriginal: boolean;
        isVintage: boolean;
        withBox: boolean;
        status: 'owned' | 'shipped' | 'pending';
        providers: Provider[];
    }[];
    providers: Provider[];
}
