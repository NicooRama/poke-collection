import React from 'react';


import styled, {css} from 'styled-components';
import {getPokemonImage} from "../../../../pokes/pokemon.utils";
import {PokemonImage} from "../../../../pokes/components/PokemonImage/PokemonImage";
import {PokemonPvpInfo, PokemonWithPvpInfo} from "../../pvpInfo.interface";
import {PokemonId} from "../../../../pokes/components/PokemonCard/PokemonIdText";
import {PokemonCardContainer} from "../../../../pokes/components/PokemonCard/PokemonCardContainer";
import {Text, VerticalDivider, Card} from "@consus/react-ui";
import {StrUtils, isLastElement} from '@consus/js-utils';
import {PokemonPvpInfoSection} from "../PokemonPvpInfoSection/PokemonPvpInfoSection";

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

const PokemonName = styled(Text).attrs({size: 'sm'})`
    text-align: center;
`

export interface PokemonWithPvpInfoCardProps {
    pokemon: PokemonWithPvpInfo;
    "data-testid"?: string;
}

const formatName = (name: string) => {
    return StrUtils.firstCapitalize(name.replaceAll('-', ' '))
}

const PokemonHeader = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: ${({theme}: any) => theme.spacing.xs}px;
    justify-content: space-evenly;
`

export const PokemonLeagueContainer = styled(Card)<{clickable: boolean}>`
    display: flex;
    gap: ${({theme}: any) => theme.spacing.sm}px;
    align-items: center;
    padding: ${({theme}: any) => theme.spacing.xxs}px;
    box-shadow: none;

    cursor: pointer;

    ${({theme, clickable}: any) =>
            clickable &&
            css`
                &:hover {
                    transition-duration: 0.25s;
                    opacity: 0.8;
                    background-color: ${theme.colors.primary.normal};
                }
            `}
    
    ${({shadow}: any) =>
            shadow &&
            css`
                opacity: 0.8;
                //background: center / contain no-repeat url('/poke-collection/assets/go/variants/shadow.png');
                //background-color: violet;
            `}
`

const PokemonPvpInfoSections = styled.div`
    display: flex;
    justify-content: center;
    border-radius: ${({theme}: any) => theme.borderRadius}px;
    
    & > div:first-child {
        border-top-left-radius: ${({theme}: any) => theme.borderRadius}px;
        border-bottom-left-radius: ${({theme}: any) => theme.borderRadius}px;
    }
    
    & > div:nth-child(3) {
        border-top-right-radius: ${({theme}: any) => theme.borderRadius}px;
        border-bottom-right-radius: ${({theme}: any) => theme.borderRadius}px;
    }
`

const sortShadows = (pvpInfos: PokemonPvpInfo[]) => pvpInfos.sort((a, b) => {
    if (a.shadow === b.shadow) {
        return 0; // No cambia el orden si ambos son iguales
    }
    return a.shadow ? 1 : -1; // Mueve los que tienen shadow en true al final
});

export const PokemonWithPvpInfoCard = ({pokemon, ...props}: PokemonWithPvpInfoCardProps) => {
    return (<StyledPokemonCardContainer data-testid={"pokemon-with-pvp-info-card"}
                                        position={pokemon.position}
                                        color={'gray.white'}
                                        withMarginsFix={true}
                                        {...props}>
        <PokemonHeader>
            <PokemonImage src={getPokemonImage(pokemon, 'normal')}
                          alt={pokemon.name}/>
            <PokemonId>{pokemon.specieId || pokemon.id}</PokemonId>
            <PokemonName>{formatName(pokemon.name)}</PokemonName>
        </PokemonHeader>
        <PokemonPvpInfoSections>
            {
                sortShadows(pokemon.pvpInfo).map((pvpInfo, index) => (
                    <>
                        <PokemonPvpInfoSection pvpInfo={pvpInfo} key={`${pokemon.name}-pvpInfo-${index}`}/>
                        {!isLastElement(pokemon.pvpInfo, index) && <VerticalDivider/>}
                    </>
                ))
            }
        </PokemonPvpInfoSections>
    </StyledPokemonCardContainer>)
};
