import React from 'react';


import styled from 'styled-components';
import {League} from "../../pvpInfo.interface";

const Image = styled.img`
    width: 20px;
`

export interface LeagueImageProps {
    league: League;
    "data-testid"?: string;
}

export const LeagueImage = ({league, ...props}:LeagueImageProps) => {
    return (<Image data-testid={"league-image"}
                   src={`/poke-collection/assets/go/pvp/${league}.png`}
                   alt={league}
        {...props} />)
};
