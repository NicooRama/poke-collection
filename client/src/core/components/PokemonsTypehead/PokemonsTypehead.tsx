import React from 'react';
import { Typeahead } from '@consus/react-ui';
import { Pokemon } from '../../../collections/collection.interface';
import { PokemonTypeaheadMenu } from './PokemonTypeaheadMenu';

export interface PokemonsTypeheadProps {
    pokemons: Pokemon[];
    onSelectPokemon: (pokemon: Pokemon) => void;
    label?: string;
    placeholder?: string;
    id?: string;
    "data-testid"?: string;
}

export const PokemonsTypehead: React.FC<PokemonsTypeheadProps> = ({
    pokemons,
    onSelectPokemon,
    label = "Pokemons",
    placeholder = "Escribi para buscar un pokemon...",
    id = "pokemon",
    ...props
}) => {
    return (
        <Typeahead
            label={label}
            labelKey="name"
            id={id}
            options={pokemons}
            placeholder={placeholder}
            renderMenu={(results: Pokemon[], menuProps: any) => (
                <PokemonTypeaheadMenu 
                    results={results}
                    onClick={onSelectPokemon}
                    {...menuProps} 
                />
            )}
            filterBy={(option, {text}) => {
                if(!text) {
                    return true;
                }
                const searches = text.split(',').map(s => s.trim()).filter(s => s);
                return searches.some(search => option.name.toLowerCase().includes(search.toLowerCase()) || option.id == search || option.specieId == search);
              }}
            {...props}
        />
    );
};
