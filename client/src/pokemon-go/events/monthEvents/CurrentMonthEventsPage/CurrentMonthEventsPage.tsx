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

const Content = styled.div`
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: ${({ theme }: any) => theme.spacing.md}px;

    ${mobileMediaQuery} {
        grid-template-columns: 1fr;
    }
`

const BigHourEventCard = styled(HourEventCard)`
    grid-column: span 2;
`

export interface CurrentMonthEventsPageProps {
    "data-testid"?: string;
}

export const CurrentMonthEventsPage = ({ ...props }: CurrentMonthEventsPageProps) => {
    const [monthEvents, isLoading] = useCurrentMonthEvents();
    const [pokemons, loadingPokemons] = useAllPokemons();


    if (isLoading || loadingPokemons) return <Loader />;

    const weekEvents = monthEvents.filter(monthEvent => monthEvent.type === EventType.Week);

    return (<Container data-testid={"current-month-events-page"}
        {...props}>
        <Content>
            <HourEventCard monthEvents={monthEvents} type={EventType.Dynamax} />
            <HourEventCard monthEvents={monthEvents} type={EventType.Featured} />
            <BigHourEventCard monthEvents={monthEvents} type={EventType.Legendary} />
        </Content>
    </Container>)
};
