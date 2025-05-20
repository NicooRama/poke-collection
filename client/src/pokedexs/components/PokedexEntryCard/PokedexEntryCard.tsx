import React from 'react';


import styled from 'styled-components';
import { PokemonEntry } from '../../pokedex.interface';
import { PokemonCardContainer } from '../../../pokes/components/PokemonCard/PokemonCardContainer';
import { Text } from '@consus/react-ui';
import { formatName, getPokemonImage } from '../../../pokes/pokemon.utils';
import { PokemonId } from '../../../pokes/components/PokemonCard/PokemonIdText';
import { PokemonImage } from '../../../pokes/components/PokemonImage/PokemonImage';


const StyledPokemonCardContainer = styled(PokemonCardContainer)`
    position: relative;
    background-color: white;
    display: grid;
    grid-template-rows: 1fr auto;
    gap: ${({theme}: any) => theme.spacing.xs}px;

    &:hover {
        background-color: white;
        opacity: 1;
        cursor: default;
    }
`

const PokemonHeader = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: ${({theme}: any) => theme.spacing.xs}px;
    justify-content: space-evenly;
`

const PokemonName = styled(Text).attrs({size: 'sm'})`
    text-align: center;
`

export const PokemonEntryNumber = styled(Text).attrs({size: 'xs', weight: 'semiBold'})`
    position: absolute;
    top: 4px;
    left: 4px;
    color: ${({theme}: any) => theme.colors.gray.darkest};
`


export interface PokedexEntryCardProps {
    pokemon: PokemonEntry;
    "data-testid"?: string;
}

export const PokedexEntryCard = ({pokemon, ...props}:PokedexEntryCardProps) => {
    return (<StyledPokemonCardContainer data-testid={"pokedex-entry-card"}
        position={'unique'}
                                        color={'gray.white'}
                                        withMarginsFix={true}
        {...props}>
      <PokemonHeader>
            <PokemonEntryNumber>{pokemon.entryNumber}</PokemonEntryNumber>
            <PokemonImage src={getPokemonImage(pokemon, 'normal')}
                          alt={pokemon.name}/>
            <PokemonId>{pokemon.specieId || pokemon.id}</PokemonId>
            <PokemonName>{formatName(pokemon.name)}</PokemonName>
        </PokemonHeader>
    </StyledPokemonCardContainer>)
};
