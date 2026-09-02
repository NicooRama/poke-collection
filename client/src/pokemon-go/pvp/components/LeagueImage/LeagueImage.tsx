import React from 'react';
import {League} from "../../pvpInfo.interface";
import styles from './LeagueImage.module.css';
import {cx} from '../../../../shared/styles/cx';

export interface LeagueImageProps {
    league: League;
    "data-testid"?: string;
}

export const LeagueImage = ({league, ...props}:LeagueImageProps) => {
    return (<img data-testid={"league-image"}
                   src={`/poke-collection/assets/go/pvp/${league}.png`}
                   alt={league}
        {...props} className={cx(styles.image, (props as {className?: string}).className)} />)
};
