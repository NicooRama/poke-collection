import React from 'react';
import { FlexContainer, Text, Card, mobileMediaQuery, Divider } from "@consus/react-ui";

import styled from 'styled-components';
import { PokemonPreviewsList } from '../../../components/PokemonPreviewsList/PokemonPreviewsList';
import { EventDateCountdown } from '../../../components/EventDateCountdown/EventDateCountdown';
import { StrUtils } from '@consus/js-utils';
import moment from 'moment';
import { MonthEvent } from '../../monthEvent.interface';
import { getMonthEventHandler, renderBonus } from '../../monthEvent.utils';
import { EventType } from '../../monthEvent.types';
import { Pokemon } from '../../../../../collections/collection.interface';
import { PokemonEventList } from '../PokemonEventList/PokemonEventList';

const StyledCard = styled(Card)`
    height: auto;
    .eventSeparator {
        display: none;
        ${mobileMediaQuery} {
            display: block;
        }
    }

    ${mobileMediaQuery} {
        width: -webkit-fill-available;
        width: -moz-available;
    }
`

const Title = styled(Text)`
    ${mobileMediaQuery} {
        text-align: center;
    }
`

const StyledFlexContainer = styled(FlexContainer)`
    justify-content: space-around;
`

export interface HourEventCardProps {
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
        <StyledCard {...props}>
        <FlexContainer direction='column' gap='xs'>
            <Title size='md' weight='bold'>{handler.monthTitle}</Title>
            <Divider/>
            <StyledFlexContainer mobile={{ direction: 'column' }}>
                {
                    filteredMonthEvents.map((monthEvent, index) => (
                        <>
                            <FlexContainer direction='column' align='center' wrap='wrap'>
                                <FlexContainer direction='column' gap='xxs' align='center'>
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
            </StyledFlexContainer>
        </FlexContainer>
    </StyledCard>
    )
};
