import React from 'react';
import { Container, Loader } from '@consus/react-ui';
import styled from 'styled-components';
import { useNextMonthEvents } from '../monthEvent.hooks';
import { EventType } from '../monthEvent.types';
import { useAllPokemons } from '../../../../pokes/pokemon.hooks';
import { HourEventCard } from '../components/HourEventCard/HourEventCard';
import { WeekEventCard } from '../components/WeekEventCard/WeekEventCard';
import moment from 'moment';

const Content = styled.div`
     display: flex;
     flex-wrap: wrap;
     gap: ${({ theme }: any) => theme.spacing.md}px;
     & > div {
        flex-grow: 1;
    }
`

const BigHourEventCard = styled(HourEventCard)`
`

const StyledWeekEventCard = styled(WeekEventCard)`
`

export interface NextMonthEventsPageProps {
    "data-testid"?: string;
}

export const NextMonthEventsPage = ({ ...props }: NextMonthEventsPageProps) => {
    const [monthEvents, isLoading] = useNextMonthEvents();
    const [pokemons, loadingPokemons] = useAllPokemons();

    if (isLoading || loadingPokemons) return <Loader />;

    const weekEvents = monthEvents.filter(monthEvent => monthEvent.type === EventType.Week);

    return (<Container data-testid={"next-month-events-page"}
        {...props}>
        <Content>
            <HourEventCard monthEvents={monthEvents} type={EventType.Dynamax} pokemons={pokemons} />
            <HourEventCard monthEvents={monthEvents} type={EventType.Featured} pokemons={pokemons} />
            <BigHourEventCard monthEvents={monthEvents} type={EventType.Legendary} pokemons={pokemons} />
            <HourEventCard monthEvents={monthEvents} type={EventType.HatchDay} pokemons={pokemons} />
            <HourEventCard monthEvents={monthEvents} type={EventType.CommunityDay} pokemons={pokemons} />
            <HourEventCard monthEvents={monthEvents} type={EventType.RaidDay} pokemons={pokemons} />
            {
                weekEvents.map(weekEvent => (
                    <StyledWeekEventCard key={weekEvent._id} monthEvent={weekEvent} pokemons={pokemons} />
                ))
            }
        </Content>
    </Container>);
}; 