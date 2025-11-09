import React from 'react';
import { CollectionVariant, Pokemon, PokemonFromCollection } from "../../collection.interface";
import { PokemonCard } from "../../../pokes/components/PokemonCard/PokemonCard";
import { Text } from "@consus/react-ui";
import styled, { css } from 'styled-components';
import { VariantIcon } from "../VariantIcon/VariantIcon";
import { Status } from "../../../groups/group.interface";
import PokemonGoHomeIcon from '../../../../public/assets/go/others/homeIcon.png';

const Container = styled.div`
    position: relative
`

const QuantityText = styled(Text).attrs({ size: 'xs', weight: 'semiBold' })`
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
    border: 2px solid ${({ theme }: any) => theme.colors.gray.black};
    border-radius: 20px;
    color: ${({ theme }: any) => theme.colors.white};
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

const GamesContainer = styled.div`
    position: absolute;
    top: 4px;
    right: 4px;
    display: flex;
    gap: 2px;
    flex-wrap: wrap;
    max-width: 60px;
    z-index: 2;
`

const GameBadge = styled.div`
    background-color: rgba(0, 0, 0, 0.7);
    color: white;
    font-size: 8px;
    font-weight: bold;
    padding: 1px 3px;
    border-radius: 3px;
    text-transform: uppercase;
    line-height: 1;
`

export interface PokemonFromCollectionCardProps {
    pokemon: Pokemon;
    pokemonCollected: PokemonFromCollection;
    onVariantChange: (pokemonCollected: PokemonFromCollection, status: Status, variant: CollectionVariant) => void | Promise<void>;
    onFromGoChange?: (pokemonCollected: PokemonFromCollection) => void | Promise<void>;
    variantToShow?: CollectionVariant;
    variants?: CollectionVariant[];
    female?: boolean;
    "data-testid"?: string;
    [props: string]: any;
}

const IsFromGoImg = styled.img<{ on: boolean }>`
    width: 25px;
    height: 25px;
    position: absolute;
    top: 10px;
    left: 10px;
    opacity: 0.2;
    ${({on}: any) => on && css`
        opacity: 1;
    `}

    cursor: pointer;
    transition-duration: 0.3s;

    &:hover {
        opacity: 1;
    }
`;

export const PokemonFromCollectionCard = ({
    pokemon,
    pokemonCollected,
    onVariantChange,
    onFromGoChange,
    variantToShow,
    onRightClick,
    variants = [],
    female = false,
    ...props
}: PokemonFromCollectionCardProps) => {
    const handleRightClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        onRightClick(pokemonCollected);
    }

    const handleVariantClick = (status: Status, variant: CollectionVariant) => {
        onVariantChange(pokemonCollected, status, variant);
    }

    const handleFromGoClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (onFromGoChange) {
            onFromGoChange(pokemonCollected);
        }
    }

    const status = () => {
        if (!variantToShow) {
            return pokemonCollected?.status || 'pending';
        }
        if (pokemonCollected?.variants) {
            return pokemonCollected.variants[variantToShow.type] || 'pending';
        }
        return 'pending';
    }

    return (<Container onContextMenu={handleRightClick}>
        {pokemonCollected?.quantity > 0 && <QuantityText>{pokemonCollected?.quantity}</QuantityText>}
        <PokemonCard pokemon={{ ...pokemon, status: status() }}
            female={female}
            {...props} />
        {
            <IsFromGoImg 
                src={PokemonGoHomeIcon} 
                alt="Pokemon Go" 
                on={pokemonCollected.isFromGo}
                onClick={handleFromGoClick}
            />
        }
        {
            pokemon.games && pokemon.games.length > 0 && (
                <GamesContainer>
                    {pokemon.games.slice(0, 3).map((game, index) => (
                        <GameBadge key={index} title={`${game.name} (${game.platform})`}>
                            {game.abbreviation}
                        </GameBadge>
                    ))}
                    {pokemon.games.length > 3 && (
                        <GameBadge title={`+${pokemon.games.length - 3} more games`}>
                            +{pokemon.games.length - 3}
                        </GameBadge>
                    )}
                </GamesContainer>
            )
        }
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
