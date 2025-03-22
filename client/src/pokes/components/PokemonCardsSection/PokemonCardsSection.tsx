import React from 'react';
import styled from 'styled-components';
import { HomePageSkeletons } from "../../../home/components/HomePageSkeletons";
import { Pokemons } from "../../../home/components/homePaye.layout";
import {
    CollectionVariant,
    Pokemon,
    PokemonFromCollection,
    PokemonGroup
} from "../../../collections/collection.interface";
import {
    PokemonFromCollectionCard
} from "../../../collections/components/PokemonFromCollectionCard/PokemonFromCollectionCard";
import { GroupSkeletons } from "../../../groups/components/GroupSkeletons";
import { SkeletonLoader } from "@consus/react-ui";
import { Status } from "../../../groups/group.interface";

const Container = styled.div`
`

export interface PokemonCardsSectionProps {
    groups: PokemonGroup[];
    findPokeCollected: (pokemon: Pokemon) => PokemonFromCollection;
    onPokemonClick: (pokemon: Pokemon) => void;
    onVariantChange: (pokemonCollected: PokemonFromCollection, status: Status, variant: CollectionVariant) => void | Promise<void>;
    onPokemonRightClick: (pokemon: PokemonFromCollection) => Promise<void>;
    variant: string; //normal or shiny
    variantToShow?: CollectionVariant;
    variants: CollectionVariant[];
    fetching: boolean;
    loading: boolean;
    "data-testid"?: string;
}

const calculateFemalePosition = (pokemon: Pokemon) => {
    if(pokemon.position === 'first') {
        return 'middle';
    }
    if(pokemon.position === 'unique' || pokemon.position === 'last') {
        return 'last';
    }
    return 'middle';
}

const getMalePosition = (malePokemon: Pokemon, femalePokemon: Pokemon | null) => {
    if(!femalePokemon) {
        return malePokemon.position;
    }
    if(malePokemon.position === 'last') {
        return 'middle';
    }
    if(malePokemon.position === 'unique') {
        return 'first';
    }
    return malePokemon.position;
}

export const PokemonCardsSection = ({
    groups,
    findPokeCollected,
    onPokemonClick,
    onPokemonRightClick,
    onVariantChange,
    variant,
    variantToShow,
    variants,
    fetching,
    loading,
    ...props
}: PokemonCardsSectionProps) => {
    return (<SkeletonLoader loading={loading} skeleton={<HomePageSkeletons />}>
        <Pokemons {...props}>
            {
                groups.map((group) => (
                    group.pokemons.map((pokemon: Pokemon) => {
                        const femalePokemon: Pokemon | null = pokemon.hasFemaleVariant ? {
                            ...pokemon,
                            gender: 'female',
                            position: calculateFemalePosition(pokemon)
                        } : null;

                        return (
                            <>
                                <PokemonFromCollectionCard pokemon={{...pokemon, position: getMalePosition(pokemon, femalePokemon)}}
                                    pokemonCollected={findPokeCollected(pokemon)}
                                    key={`${pokemon.id}-${pokemon.gender}`}
                                    onClick={() => {
                                        onPokemonClick(pokemon);
                                    }}
                                    onRightClick={onPokemonRightClick}
                                    onVariantChange={onVariantChange}
                                    imageVariant={variant}
                                    variants={variants}
                                    variantToShow={variantToShow}
                                />
                                {
                                    femalePokemon && (
                                        <PokemonFromCollectionCard pokemon={femalePokemon}
                                            pokemonCollected={findPokeCollected(femalePokemon)}
                                            key={femalePokemon.id}
                                            onClick={() => {
                                                onPokemonClick(femalePokemon);
                                            }}
                                            onRightClick={onPokemonRightClick}
                                            onVariantChange={onVariantChange}
                                            imageVariant={variant}
                                            variants={variants}
                                            variantToShow={variantToShow} 
                                            female={true}
                                            />
                                    )
                                }
                            </>
                        )
                    })
                ))
            }
            {fetching && <GroupSkeletons />}
        </Pokemons>
    </SkeletonLoader>)
};
;
