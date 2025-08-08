export interface DynamaxPokemon {
    _id?: string;
    id: number;
    number: number;
    name: string;
    region: string;
    type: 'dynamax' | 'gigantamax';
} 