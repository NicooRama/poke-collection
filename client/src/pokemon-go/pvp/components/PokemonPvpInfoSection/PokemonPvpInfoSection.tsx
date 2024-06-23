import React from 'react';


import styled, {css} from 'styled-components';
import {leagues} from "../../pvpInfo.constants";
import {PokemonLeagueContainer} from "../PokemonWithPvpInfoCard/PokemonWithPvpInfoCard";
import {PokemonPvpInfo} from "../../pvpInfo.interface";
import { isLastElement } from '@consus/js-utils';
import {Divider, Text} from '@consus/react-ui'

const Container = styled.div<{shadow: boolean}>`
    display: flex;
    gap: ${({theme}: any) => theme.spacing.xxs}px;
    flex-direction: column;
    ${({shadow}: any) =>
            shadow &&
            css`
                background-color: violet;
            `}
`

const LeagueImage = styled.img`
    width: 20px;
`

export interface PokemonPvpInfoProps {
    pvpInfo: PokemonPvpInfo;
    "data-testid"?: string;
}

export const PokemonPvpInfoSection = ({pvpInfo, ...props}: PokemonPvpInfoProps) => {
    return (<Container {...props} shadow={pvpInfo.shadow}>
        {
            leagues.map((league, i) => {
                const ranking = pvpInfo?.leagues[league]?.ranking;
                return (
                    <>
                        <PokemonLeagueContainer>
                            <LeagueImage src={`/poke-collection/assets/go/pvp/${league}.png`}/>
                            <Text size={'sm'}>{ranking ? `#${ranking}` : '-'}</Text>
                        </PokemonLeagueContainer>
                        {!isLastElement(leagues, i) && <Divider/>}
                    </>
                )
            })
        }
    </Container>)
};
