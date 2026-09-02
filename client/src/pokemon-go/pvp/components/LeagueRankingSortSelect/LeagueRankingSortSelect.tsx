import React from 'react';
import {leagues} from "../../pvpInfo.constants";
import {Select, Text, useSingleValueFilter} from '@consus/react-ui'
import {LeagueImage} from "../LeagueImage/LeagueImage";
import {useQueryParams} from "../../../../core/router.hooks";
import styles from './LeagueRankingSortSelect.module.css';

export interface LeagueRankingSortSelectProps {
    "data-testid"?: string;
}
const render = (item) => <div className={styles.itemContainer}>
    <Text size="sm">Ordenar por:</Text>
    <LeagueImage league={item.value}/>
    <Text className={styles.styledText} size="sm">({item.label})</Text>
</div>

export const LeagueRankingSortSelect = ({...props}:LeagueRankingSortSelectProps) => {
    const options = leagues.map((league) => ({value: league, label: league}));
    const [_, changeFilter] = useSingleValueFilter(options, 'sort', 'value');
    const {sort} = useQueryParams();

    const selected = options.find((option) => option.value === sort);

    const onChange = (value) => {
        changeFilter()(value)
    }

    return (<Select data-testid={"league-ranking-sort-select"}
                    items={options}
                    render={render}
                    onChange={onChange}
                    selected={selected}
                    placeholder={'Ordenar por...'}
        {...props} />)
};
