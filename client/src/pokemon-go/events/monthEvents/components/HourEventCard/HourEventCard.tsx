import React from 'react';
import {FlexContainer, Text, Card, Divider} from '@consus/react-ui';
import { EventDateCountdown } from '../../../components/EventDateCountdown/EventDateCountdown';
import { StrUtils } from '@consus/js-utils';
import moment from 'moment';
import { MonthEvent } from '../../monthEvent.interface';
import { getMonthEventHandler, renderBonus } from '../../monthEvent.utils';
import { EventType } from '../../monthEvent.types';
import { Pokemon } from '../../../../../collections/collection.interface';
import { PokemonEventList } from '../PokemonEventList/PokemonEventList';
import styles from './HourEventCard.module.css';
import {cx} from '../../../../../shared/styles/cx';

export interface HourEventCardProps {
    className?: string;
    "data-testid"?: string;
    monthEvents: MonthEvent[];
    type: EventType;
    pokemons: Pokemon[];
}

export const HourEventCard = ({ monthEvents, type, pokemons, ...props }: HourEventCardProps) => {
    const filteredMonthEvents = monthEvents.filter(monthEvent => monthEvent.type === type && moment(monthEvent.endDate).isAfter(moment()));
    const handler = getMonthEventHandler(type); 

    if (filteredMonthEvents.length === 0) return null;

    const hasBonuses = filteredMonthEvents.some(monthEvent => monthEvent.bonuses.length > 0);

    return (
        <Card {...props} className={cx(styles.styledCard, (props as {className?: string}).className)}>
        <FlexContainer direction='column' gap='sm'>
            <Text className={styles.title} size='md' weight='bold'>{handler.monthTitle}</Text>
            <Divider/>
            <FlexContainer className={styles.styledFlexContainer} mobile={{ direction: 'column' }}>
                {
                    filteredMonthEvents.map((monthEvent, index) => (
                        <>
                            <FlexContainer direction='column' align='center' wrap='wrap'>
                                <FlexContainer direction='column' gap='xs' align='center'>
                                    <Text size='xs'>{StrUtils.firstCapitalize(moment(monthEvent.startDate).format('dddd DD'))}</Text>
                                    <EventDateCountdown size='xs' short={true} monthEvent={monthEvent} />
                                </FlexContainer>
                                <PokemonEventList
                                    eventPokemons={handler.getPokemons(monthEvent)}
                                    pokemons={pokemons}
                                />
                                {hasBonuses && <Text size='xs'>{monthEvent.bonuses.map(renderBonus)}</Text>}
                            </FlexContainer>
                            {
                                index !== filteredMonthEvents.length - 1 &&
                                <Divider className='eventSeparator' />
                            }
                        </>
                    ))
                }
            </FlexContainer>
        </FlexContainer>
    </Card>
    )
};
