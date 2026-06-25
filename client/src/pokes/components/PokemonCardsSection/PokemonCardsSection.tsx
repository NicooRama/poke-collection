import React from 'react';
import styled from 'styled-components';
import { HomePageSkeletons } from "../../../home/components/HomePageSkeletons";
import { Pokemons } from "../../../home/components/homePaye.layout";
import {
    CollectionVariant,
    Pokemon,
    PokemonFromCollection,
    PokemonGroup,
    EvolutionCondition
} from "../../../collections/collection.interface";
import {
    PokemonFromCollectionCard
} from "../../../collections/components/PokemonFromCollectionCard/PokemonFromCollectionCard";
import {
    PokemonFromCollectionLargeCard
} from "../../../collections/components/PokemonFromCollectionCard/PokemonFromCollectionLargeCard";
import { GroupSkeletons } from "../../../groups/components/GroupSkeletons";
import { SkeletonLoader, SkeletonSquare } from "@consus/react-ui";
import { Status } from "../../../groups/group.interface";
import { displayPokemon } from '../../../home/pokemon.utils';
import { isLastElement } from '@consus/js-utils';
import { usePokemonBalls } from '../../../pokemon-pokeballs/pokemonPokeballs.hooks';
import { usePokeballs } from '../../../pokeballs/pokeball.hooks';

const Container = styled.div`
`

export interface PokemonCardsSectionProps {
    groups: PokemonGroup[];
    findPokeCollected: (pokemon: Pokemon) => PokemonFromCollection;
    onPokemonClick: (pokemon: Pokemon) => void;
    onVariantChange: (pokemonCollected: PokemonFromCollection, status: Status, variant: CollectionVariant) => void | Promise<void>;
    onFromGoChange?: (pokemonCollected: PokemonFromCollection) => void | Promise<void>;
    onAlphaChange?: (pokemonCollected: PokemonFromCollection) => void | Promise<void>;
    onPokemonRightClick: (pokemon: PokemonFromCollection) => Promise<void>;
    variant: string; //normal or shiny
    variantToShow?: CollectionVariant;
    variants: CollectionVariant[];
    fetching: boolean;
    loading: boolean;
    cardType?: 'compact' | 'large';
    "data-testid"?: string;
    evolutionConditions?: Map<number, EvolutionCondition>;
}

const calculateFemalePosition = (pokemon: Pokemon) => {
    if (pokemon.position === 'first') {
        return 'middle';
    }
    if (pokemon.position === 'unique' || pokemon.position === 'last') {
        return 'last';
    }
    return 'middle';
}

const getMalePosition = (malePokemon: Pokemon, femalePokemon: Pokemon | null, hasAdditionalForms: boolean) => {
    if (hasAdditionalForms && malePokemon.position === 'unique') {
        return 'first';
    }
    if (hasAdditionalForms && malePokemon.position === 'last') {
        return 'middle';
    }
    if (!femalePokemon) {
        return malePokemon.position;
    }
    if (malePokemon.position === 'last') {
        return 'middle';
    }
    if (malePokemon.position === 'unique') {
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
    onFromGoChange,
    onAlphaChange,
    variant,
    variantToShow,
    variants,
    fetching,
    loading,
    cardType = 'compact',
    evolutionConditions,
    ...props
}: PokemonCardsSectionProps) => {
    const CardComponent = cardType === 'large' ? PokemonFromCollectionLargeCard : PokemonFromCollectionCard;

    return (<SkeletonLoader loading={loading} skeleton={<Pokemons>
        {[...Array(80)].map((_, index) => (
            <SkeletonSquare key={index} width={119} height={119} />
        ))}
    </Pokemons>}>
        <Pokemons {...props} type={cardType}>
            {
                groups.map((group) => (
                    group.pokemons.map((pokemon: Pokemon) => {
                        const femalePokemon: Pokemon | null = pokemon.hasFemaleVariant ? {
                            ...pokemon,
                            gender: 'female',
                            position: calculateFemalePosition(pokemon)
                        } : null;

                        const forms = pokemon.forms.slice(1);
                        const hasAdditionalForms = forms.length > 0;

                        const evolutionCondition = evolutionConditions?.get(pokemon.id);

                        return (
                            <>
                                <CardComponent pokemon={{ ...pokemon, position: getMalePosition(pokemon, femalePokemon, hasAdditionalForms) }}
                                    pokemonCollected={findPokeCollected(pokemon)}
                                    key={`${pokemon.id}-${pokemon.gender}`}
                                    onClick={() => {
                                        onPokemonClick(pokemon);
                                    }}
                                    onRightClick={onPokemonRightClick}
                                    onVariantChange={onVariantChange}
                                    onFromGoChange={onFromGoChange}
                                    onAlphaChange={onAlphaChange}
                                    imageVariant={variant as 'normal' | 'shiny'}
                                    variants={variants}
                                    variantToShow={variantToShow}
                                    description={hasAdditionalForms ? displayPokemon(pokemon.forms[0]) : undefined}
                                    evolutionCondition={evolutionCondition}
                                />
                                {
                                    femalePokemon && (
                                        <CardComponent pokemon={femalePokemon}
                                            pokemonCollected={findPokeCollected(femalePokemon)}
                                            key={femalePokemon.id}
                                            onClick={() => {
                                                onPokemonClick(femalePokemon);
                                            }}
                                            onRightClick={onPokemonRightClick}
                                            onVariantChange={onVariantChange}
                                            onFromGoChange={onFromGoChange}
                                            onAlphaChange={onAlphaChange}
                                            imageVariant={variant as 'normal' | 'shiny'}
                                            variants={variants}
                                            variantToShow={variantToShow}
                                            female={true}
                                            evolutionCondition={evolutionConditions?.get(femalePokemon.id)}
                                        />
                                    )
                                }
                                {
                                    forms.map((form, index) => {
                                        const formImage = form.image ? {
                                            normal: form.image.normal || pokemon.image.normal,
                                            shiny: form.image.shiny || pokemon.image.shiny,
                                        } : pokemon.image;

                                        const formPokemon: Pokemon = {
                                            ...pokemon,
                                            form: form.name,
                                            image: formImage,
                                            position: isLastElement(forms, index) ? 'last' : 'middle'
                                        }

                                        return (
                                            <CardComponent pokemon={formPokemon}
                                                pokemonCollected={findPokeCollected(formPokemon)}
                                                key={`${pokemon.id}-${pokemon.gender}-${pokemon.form}`}
                                                onClick={() => {
                                                    onPokemonClick(formPokemon);
                                                }}
                                                onRightClick={onPokemonRightClick}
                                                onVariantChange={onVariantChange}
                                                onFromGoChange={onFromGoChange}
                                                onAlphaChange={onAlphaChange}
                                                imageVariant={variant as 'normal' | 'shiny'}
                                                variants={variants}
                                                variantToShow={variantToShow}
                                                description={displayPokemon(form)}
                                                evolutionCondition={evolutionConditions?.get(formPokemon.id)}
                                            />
                                        )
                                    })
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
