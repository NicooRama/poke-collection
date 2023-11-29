import React from 'react';
import {Pokemon} from "../../collection.interface";
import {PokemonCard} from "../../../pokes/components/PokemonCard/PokemonCard";

export interface PokemonFromCollectionCardProps {
    pokemon: Pokemon;
    "data-testid"?: string;
    [props: string]: any;
}

export const PokemonFromCollectionCard = ({pokemon, ...props}:PokemonFromCollectionCardProps) => {
    return (<PokemonCard pokemon={{...pokemon, status: pokemon.status || 'pending'}} {...props}/>)
};
