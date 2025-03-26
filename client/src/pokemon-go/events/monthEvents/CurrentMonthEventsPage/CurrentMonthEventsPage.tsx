import React from 'react';
import { Container, Card, Text, Loader, mobileMediaQuery, Divider } from '@consus/react-ui';


import styled from 'styled-components';
import { FlexContainer } from '@consus/react-ui';
import { useCurrentMonthEvents } from '../monthEvent.hooks';
import { EventType } from '../monthEvent.types';
import { useAllPokemons } from '../../../../pokes/pokemon.hooks';
import { PokemonPreviewImage } from '../../components/PokemonPreviewImage/PokemonPreviewImage';
import { PokemonPreviewsList } from '../../components/PokemonPreviewsList/PokemonPreviewsList';
import { renderBonus, renderBonusType } from '../monthEvent.utils';
import moment from 'moment';
import { StrUtils } from '@consus/js-utils';
import { EventDateCountdown } from '../../components/EventDateCountdown/EventDateCountdown';
import { HourEventCard } from '../components/HourEventCard/HourEventCard';
import { WeekEventCard } from '../components/WeekEventCard/WeekEventCard';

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

export interface CurrentMonthEventsPageProps {
    "data-testid"?: string;
}

export const CurrentMonthEventsPage = ({ ...props }: CurrentMonthEventsPageProps) => {
    const [monthEvents, isLoading] = useCurrentMonthEvents();
    const [pokemons, loadingPokemons] = useAllPokemons();


    if (isLoading || loadingPokemons) return <Loader />;

    const weekEvents = monthEvents.filter(monthEvent => monthEvent.type === EventType.Week && moment(monthEvent.endDate).isAfter(moment()));

    return (<Container data-testid={"current-month-events-page"}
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
    </Container>)
};
