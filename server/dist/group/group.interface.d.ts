import { Provider } from "../provider/provider.interface";
export declare enum Status {
    owned = "owned",
    shipped = "shipped",
    pending = "pending"
}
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
        status: Status;
        providers: Provider[];
    }[];
    providers: Provider[];
}
