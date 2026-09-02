import React, { useRef } from 'react';
import { Typeahead } from '@consus/react-ui';
import { Pokemon } from '../../../collections/collection.interface';
import { PokemonTypeaheadMenu } from './PokemonTypeaheadMenu';

const matchesSearch = (pokemon: Pokemon, searches: string[]) =>
    searches.some(search =>
        pokemon.name.toLowerCase().includes(search.toLowerCase()) ||
        String(pokemon.id) === search ||
        String(pokemon.specieId) === search
    );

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
    // filterBy runs once per option; cache the matched chain ids for the current
    // text so we compute the chains a single time instead of for every option.
    const chainCacheRef = useRef<{ text: string; chainIds: Set<number> } | null>(null);

    const getMatchedChainIds = (text: string, searches: string[]): Set<number> => {
        if (chainCacheRef.current?.text === text) {
            return chainCacheRef.current.chainIds;
        }
        const chainIds = new Set(
            pokemons
                .filter(p => matchesSearch(p, searches))
                .map(p => p.evolutionChainId)
                .filter(Boolean)
        );
        chainCacheRef.current = { text, chainIds };
        return chainIds;
    };

    const filterBy = (option, {text}) => {
        if(!text) {
            return true;
        }
        const searches = text.split(',').map(s => s.trim()).filter(s => s);
        if (matchesSearch(option, searches)) {
            return true;
        }
        // Also show pokemons that share an evolution chain with a match.
        const matchedChainIds = getMatchedChainIds(text, searches);
        return !!option.evolutionChainId && matchedChainIds.has(option.evolutionChainId);
      }

    return (
        <Typeahead
            label={label}
            labelKey="name"
            id={id}
            options={pokemons as unknown as Record<string, unknown>[]}
            placeholder={placeholder}
            renderMenu={(results, menuProps: any) => (
                <PokemonTypeaheadMenu 
                    results={results as unknown as Pokemon[]}
                    onClick={onSelectPokemon}
                    {...menuProps} 
                />
            )}
            filterBy={filterBy}
            {...props}
        />
    );
};
