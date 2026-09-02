import React from 'react';
import {FlexContainer, Divider} from '@consus/react-ui';

import { PokemonEventList } from '../PokemonEventList/PokemonEventList';
import { EventPokemon } from '../../../eventChecklists/eventChecklist.interface';
import { Pokemon } from '../../../../../collections/collection.interface';
import styles from './WeekEventCardSection.module.css';

export interface WeekEventCardSectionProps {
    "data-testid"?: string;
    eventPokemons: EventPokemon[];
    pokemons: Pokemon[];
    icon: string;
    title: string;
}

export const WeekEventCardSection = ({eventPokemons, pokemons, icon, title, ...props }: WeekEventCardSectionProps) => {
    return (<FlexContainer {...props}>
        <img className={styles.sectionIcon} src={icon} alt={title} />
        <Divider orientation='vertical' />
        <PokemonEventList className={styles.styledPokemonEventList}
            eventPokemons={eventPokemons}
            pokemons={pokemons}
        />
    </FlexContainer>)
};
