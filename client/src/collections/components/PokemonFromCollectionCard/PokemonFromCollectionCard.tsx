import React from 'react';
import {Pokemon, PokemonFromCollection} from "../../collection.interface";
import {PokemonCard} from "../../../pokes/components/PokemonCard/PokemonCard";
import {Text} from "@consus/react-ui";
import styled from 'styled-components';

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

export interface PokemonFromCollectionCardProps {
    pokemon: Pokemon;
    pokemonCollected: PokemonFromCollection
    "data-testid"?: string;

    [props: string]: any;
}

export const PokemonFromCollectionCard = ({
                                              pokemon,
                                              pokemonCollected,
                                              onRightClick,
                                              ...props
                                          }: PokemonFromCollectionCardProps) => {
    const handleRightClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        onRightClick(pokemonCollected);
    }

    return (<Container onContextMenu={handleRightClick}>
        {pokemonCollected?.quantity > 0 && <QuantityText>{pokemonCollected?.quantity}</QuantityText>}
        <PokemonCard pokemon={{...pokemon, status: pokemonCollected?.status || 'pending'}} {...props}/>
    </Container>)
};
