import React from 'react';

import {leagues} from "../../pvpInfo.constants";
import {PokemonLeagueContainer} from "../PokemonWithPvpInfoCard/PokemonWithPvpInfoCard";
import {League, PokemonPvpInfo} from "../../pvpInfo.interface";

import {Text} from '@consus/react-ui';
import {generateMoreDetailsLink} from "../../pvpInfo.utils";
import {LeagueImage} from "../LeagueImage/LeagueImage";
import styles from "./PokemonPvpInfoSection.module.css";

export interface PokemonPvpInfoProps {
    pvpInfo: PokemonPvpInfo;
    "data-testid"?: string;
}

export const PokemonPvpInfoSection = ({pvpInfo, ...props}: PokemonPvpInfoProps) => {
    const goToDetails = (league: League) => {
        const link = generateMoreDetailsLink(pvpInfo, league);
        window.open(link, '_blank');
    }

    return (<div className={styles.container} data-shadow={pvpInfo.shadow || undefined} {...props}>
        {
            leagues.map((league) => {
                const ranking = pvpInfo?.leagues[league]?.ranking;
                const ivs = pvpInfo?.leagues[league]?.perfectIVs;

                return (
                    <>
                        <PokemonLeagueContainer shadow={pvpInfo.shadow} clickable={!!ranking}>
                            <LeagueImage league={league}/>
                            {
                                ranking ? <div className={styles.leagueRanking} onClick={() => goToDetails(league)}>
                                    <Text size={'sm'}>#{ranking}</Text>
                                    <Text size={'xs'}>
                                        {ivs?.atk}/{ivs?.def}/{ivs?.hp}
                                    </Text>
                                </div> : <Text size={'sm'}>-</Text>

                            }
                        </PokemonLeagueContainer>
                    </>
                )
            })
        }
    </div>)
};
