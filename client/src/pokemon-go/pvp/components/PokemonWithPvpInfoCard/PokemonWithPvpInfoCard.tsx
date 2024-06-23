import React from 'react';


import styled from 'styled-components';
import {getPokemonImage} from "../../../../pokes/pokemon.utils";
import {PokemonImage} from "../../../../pokes/components/PokemonImage/PokemonImage";
import {PokemonWithPvpInfo} from "../../pvpInfo.interface";
import {PokemonId} from "../../../../pokes/components/PokemonCard/PokemonIdText";
import {PokemonCardContainer} from "../../../../pokes/components/PokemonCard/PokemonCardContainer";
import {Text, VerticalDivider} from "@consus/react-ui";
import {StrUtils, isLastElement} from '@consus/js-utils';
import {PokemonPvpInfoSection} from "../PokemonPvpInfoSection/PokemonPvpInfoSection";

const StyledPokemonCardContainer = styled(PokemonCardContainer)`
    position: relative;
    background-color: white;
    display: grid;
    grid-template-rows: 1fr auto;
    gap: ${({theme}: any) => theme.spacing.xs}px;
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

export const PokemonLeagueContainer = styled.div`
    display: flex;
    gap: ${({theme}: any) => theme.spacing.sm}px;
    align-items: center;
`

const PokemonPvpInfoSections = styled.div`
    display: flex;
    gap: ${({theme}: any) => theme.spacing.sm}px;
    justify-content: center;
`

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
                pokemon.pvpInfo.map((pvpInfo, index) => (
                    <>
                        <PokemonPvpInfoSection pvpInfo={pvpInfo} key={`${pokemon.name}-pvpInfo-${index}`}/>
                        {!isLastElement(pokemon.pvpInfo, index) && <VerticalDivider/>}
                    </>
                ))
            }
        </PokemonPvpInfoSections>
    </StyledPokemonCardContainer>)
};
