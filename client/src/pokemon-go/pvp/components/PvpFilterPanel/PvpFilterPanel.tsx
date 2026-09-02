import React from 'react';
import {PokemonFilterName} from "../../../../groups/components/PokemonFilterName";
import {LeagueRankingSortSelect} from "../LeagueRankingSortSelect/LeagueRankingSortSelect";
import styles from './PvpFilterPanel.module.css';
import {cx} from '../../../../shared/styles/cx';

export interface PvpFilterPanelProps {
    "data-testid"?: string;
}

export const PvpFilterPanel = ({...props}:PvpFilterPanelProps) => {
    return (<div data-testid={"pvp-filter-panel"}
        {...props} className={cx(styles.container, (props as {className?: string}).className)}>
        <PokemonFilterName/>
        <LeagueRankingSortSelect />
    </div>)
};
