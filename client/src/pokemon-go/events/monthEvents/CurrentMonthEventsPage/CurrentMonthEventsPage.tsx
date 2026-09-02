import React from 'react';
import {Container, Loader} from '@consus/react-ui';
import { useCurrentMonthEvents } from '../monthEvent.hooks';
import { EventType } from '../monthEvent.types';
import { useAllPokemons } from '../../../../pokes/pokemon.hooks';
import moment from 'moment';
import { HourEventCard } from '../components/HourEventCard/HourEventCard';
import { WeekEventCard } from '../components/WeekEventCard/WeekEventCard';
import styles from './CurrentMonthEventsPage.module.css';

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
        <div className={styles.content}>
            <HourEventCard monthEvents={monthEvents} type={EventType.Dynamax} pokemons={pokemons} />
            <HourEventCard monthEvents={monthEvents} type={EventType.Featured} pokemons={pokemons} />
            <HourEventCard monthEvents={monthEvents} type={EventType.Legendary} pokemons={pokemons} />
            <HourEventCard monthEvents={monthEvents} type={EventType.HatchDay} pokemons={pokemons} />
            <HourEventCard monthEvents={monthEvents} type={EventType.CommunityDay} pokemons={pokemons} />
            <HourEventCard monthEvents={monthEvents} type={EventType.RaidDay} pokemons={pokemons} />
            {
                weekEvents.map(weekEvent => (
                    <WeekEventCard key={weekEvent._id} monthEvent={weekEvent} pokemons={pokemons} />
                ))
            }
        </div>
    </Container>)
};
