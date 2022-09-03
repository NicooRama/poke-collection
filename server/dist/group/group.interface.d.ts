import { Provider } from "../provider/provider.interface";
export interface Group {
    pokemons: {
        name: string;
        image: string;
        status: 'owned' | 'shipped' | 'pending';
        providers: Provider[];
    }[];
    providers: Provider[];
}
