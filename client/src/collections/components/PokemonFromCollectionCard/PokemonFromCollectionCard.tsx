import React from 'react';
import {CollectionVariant, Pokemon, PokemonFromCollection, EvolutionCondition} from "../../collection.interface";
import {PokemonCard} from "../../../pokes/components/PokemonCard/PokemonCard";
import {Text} from "@consus/react-ui";
import styled, {css} from 'styled-components';
import {VariantIcon} from "../VariantIcon/VariantIcon";
import {Status} from "../../../groups/group.interface";
import PokemonGoHomeIcon from '../../../../public/assets/go/others/homeIcon.png';
import AlphaIcon from '../../../../public/assets/home/alpha.png';
import {usePokemonFromCollectionCard} from './pokemonFromCollectionCard.hook';
import {IsAlphaImage, IsFromGoImage, SpecialVariantImage} from "./SpecialVariantImage";
import {PokemonPokeballsList} from "../../../pokemon-pokeballs/components/PokemonPokeballsList";

const Container = styled.div`
    position: relative
`

const QuantityText = styled(Text).attrs({size: 'xs', weight: 'semiBold'})`
    display: flex;
    place-content: center;
    place-items: center;
    position: absolute;
    top: 0;
    left: 0;
    width: 18px;
    height: 18px;
    margin: 4px;
    background-color: white;
    border: 2px solid ${({theme}: any) => theme.colors.gray.black};
    border-radius: 20px;
    color: ${({theme}: any) => theme.colors.white};
    z-index: 1;
`

const VariantsContainer = styled.div`
    position: absolute;
    display: flex;
    justify-content: center;
    gap: 2px;
    flex-wrap: wrap;
    bottom: 4px;
    width: 90%;
    left: 0;
    right: 0;
    margin-left: auto;
    margin-right: auto;
`

const StyledPokemonPokeballsList = styled(PokemonPokeballsList)`
    position: absolute;
    top: 32%;
    right: ${({theme}: any) => theme.spacing.xxs}px;
`


export interface PokemonFromCollectionCardProps {
    pokemon: Pokemon;
    pokemonCollected: PokemonFromCollection;
    onVariantChange: (pokemonCollected: PokemonFromCollection, status: Status, variant: CollectionVariant) => void | Promise<void>;
    onFromGoChange?: (pokemonCollected: PokemonFromCollection) => void | Promise<void>;
    onAlphaChange?: (pokemonCollected: PokemonFromCollection) => void | Promise<void>;
    variantToShow?: CollectionVariant;
    imageVariant?: 'normal' | 'shiny'
    variants?: CollectionVariant[];
    female?: boolean;
    "data-testid"?: string;

    [props: string]: any;

    evolutionCondition?: EvolutionCondition;
}

export const PokemonFromCollectionCard = ({
                                              pokemon,
                                              pokemonCollected,
                                              onVariantChange,
                                              onFromGoChange,
                                              onAlphaChange,
                                              variantToShow,
                                              onRightClick,
                                              variants = [],
                                              female = false,
                                              imageVariant,
                                              ...props
                                          }: PokemonFromCollectionCardProps) => {

    const {handleRightClick, handleVariantClick, handleFromGoClick, handleAlphaClick, status} = usePokemonFromCollectionCard({
        pokemonCollected,
        onRightClick,
        onVariantChange,
        onFromGoChange,
        onAlphaChange,
        variantToShow,
    });

    return (<Container onContextMenu={handleRightClick}>
        {pokemonCollected?.quantity > 0 && <QuantityText>{pokemonCollected?.quantity}</QuantityText>}
        <PokemonCard pokemon={{...pokemon, status: status()}}
                     female={female}
                     imageVariant={imageVariant}
                     {...props} />
        <IsFromGoImage
            src={PokemonGoHomeIcon}
            alt="Pokemon Go"
            on={pokemonCollected.isFromGo}
            onClick={handleFromGoClick}
        />
        <IsAlphaImage
            src={AlphaIcon}
            alt="Alfa"
            on={pokemonCollected.alpha}
            onClick={handleAlphaClick}
        />
        <StyledPokemonPokeballsList pokemon={pokemon} variant={imageVariant || 'normal'}
                                    formName={pokemon.form || pokemon.forms?.[0]?.name} withBorder={false}
                                    onlyBest={true}/>
        {
            !variantToShow && <VariantsContainer>
                {
                    variants.map((variant) => {
                        return <VariantIcon variant={variant}
                                            key={variant.type}
                                            status={pokemonCollected.variants ? pokemonCollected.variants[variant.type] : 'pending'}
                                            onClick={handleVariantClick}
                        />
                    })
                }
            </VariantsContainer>
        }
    </Container>)
};
