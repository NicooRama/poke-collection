import React from 'react';
import styled from 'styled-components';
import {HomePageSkeletons} from "../../../home/components/HomePageSkeletons";
import {Pokemons} from "../../../home/components/homePaye.layout";
import {Pokemon, PokemonFromCollection, PokemonGroup} from "../../../collections/collection.interface";
import {
    PokemonFromCollectionCard
} from "../../../collections/components/PokemonFromCollectionCard/PokemonFromCollectionCard";
import {GroupSkeletons} from "../../../groups/components/GroupSkeletons";
import {SkeletonLoader} from "@consus/react-ui";

const Container = styled.div`
`

export interface PokemonCardsSectionProps {
    groups: PokemonGroup[];
    findPokeCollected: (pokemon: Pokemon) => PokemonFromCollection;
    onPokemonClick: (pokemon: Pokemon) => void;
    onPokemonRightClick: (pokemon: PokemonFromCollection) => Promise<void>;
    variant: string;
    fetching: boolean;
    loading: boolean;
    "data-testid"?: string;
}

export const PokemonCardsSection = ({
                                        groups,
                                        findPokeCollected,
                                        onPokemonClick,
                                        onPokemonRightClick,
                                        variant,
                                        fetching,
                                        loading,
                                        ...props
                                    }: PokemonCardsSectionProps) => {
    return (<SkeletonLoader loading={loading} skeleton={<HomePageSkeletons/>}>
        <Pokemons {...props}>
            {
                groups.map((group) => (
                    group.pokemons.map((pokemon: Pokemon) => (
                        <PokemonFromCollectionCard pokemon={pokemon}
                                                   pokemonCollected={findPokeCollected(pokemon)}
                                                   key={pokemon.id}
                                                   onClick={() => {
                                                       onPokemonClick(pokemon);
                                                   }}
                                                   onRightClick={onPokemonRightClick}
                                                   imageVariant={variant}
                        />
                    ))
                ))
            }
            {fetching && <GroupSkeletons/>}
        </Pokemons>
    </SkeletonLoader>)
};
;
