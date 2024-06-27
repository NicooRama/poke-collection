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
    padding: ${({theme}: any) => theme.spacing.xs}px;
    ${({shadow}: any) =>
            shadow &&
            css`
                background: center / contain no-repeat url('/poke-collection/assets/go/variants/shadow.png');
            `}
`

const LeagueImage = styled.img`
    width: 20px;
`

const LeagueRankingContainer = styled.div`
    display: flex;
    gap: ${({theme}: any) => theme.spacing.xxs}px;
    align-items: center;
    justify-content: center;
`

const ShadowImage = styled.img`
    position: absolute;
    transform: scale(2);
    top: 60%;
    left: 62%
`

export interface PokemonPvpInfoProps {
    pvpInfo: PokemonPvpInfo;
    "data-testid"?: string;
}

export const PokemonPvpInfoSection = ({pvpInfo, ...props}: PokemonPvpInfoProps) => {
    return (<Container {...props} shadow={pvpInfo.shadow}>
        {
            leagues.map((league) => {
                const ranking = pvpInfo?.leagues[league]?.ranking;
                const ivs = pvpInfo?.leagues[league]?.perfectIVs;
                return (
                    <>
                        <PokemonLeagueContainer shadow={pvpInfo.shadow}>
                            <LeagueImage src={`/poke-collection/assets/go/pvp/${league}.png`}/>
                            {
                                ranking ? <LeagueRankingContainer>
                                    <Text size={'sm'}>#{ranking}</Text>
                                    <Text size={'xs'}>
                                        {ivs?.atk}/{ivs?.def}/{ivs?.hp}
                                    </Text>
                                </LeagueRankingContainer> : <Text size={'sm'}>-</Text>

                            }
                        </PokemonLeagueContainer>
                    </>
                )
            })
        }
    </Container>)
};
