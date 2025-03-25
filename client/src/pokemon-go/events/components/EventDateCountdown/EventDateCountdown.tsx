import moment from 'moment';
import React from 'react';
import { MonthEvent } from '../../monthEvents/monthEvent.interface';
import { Text } from '@consus/react-ui';
import styled from 'styled-components';

const Container = styled.div`
`

export interface EventDateCountdownProps {
    monthEvent: MonthEvent;
    "data-testid"?: string;
    short?: boolean;
    [props: string]: any;
}

export const EventDateCountdown = ({monthEvent, short = false, ...props}:EventDateCountdownProps) => {
    const started = moment(monthEvent.startDate).isSameOrBefore(moment());
    const ended = monthEvent.endDate ? moment(monthEvent.endDate).isBefore(moment()) : false;

    const size = props.size || 'sm';

    const calculateDiff = (date: Date | string): {messure: string, value: number} => {
        const days =  moment(date).diff(moment(), 'days')
        if (days > 0) {
            return {messure: days > 1 ? 'dias' : 'dia', value: days};
        }
        const hours = moment(date).diff(moment(), 'hours')
        if (hours > 0) {
            return {messure: hours > 1 ? 'horas' : 'hora', value: hours};
        }
        const minutes = moment(date).diff(moment(), 'minutes')
        if (minutes > 0) {
            return {messure: minutes > 1 ? 'minutos' : 'minuto', value: minutes};
        }
        return {messure: 'minutos', value: 0};
    }

    if (!started && !ended) {
        const {value, messure} = calculateDiff(monthEvent.startDate);
        return (
            <Text size={size} weight={'semiBold'} textAlign={'center'} {...props}>
                <Text color='fade' tag='span' size={size}>{short ? 'En ' : 'Empieza en '}</Text>
                {value}
                <Text color='fade' tag='span' size={size}>{' '}{messure}</Text>
            </Text>
        );
    }

    if (started && !ended) {
        const {value, messure} = calculateDiff(monthEvent.endDate);
        return (
            <Text size={size} weight={'semiBold'} textAlign={'center'} {...props}>
                <Text color='fade' tag='span' size={size}>Termina en </Text>
                {value}
                <Text color='fade' tag='span' size={size}>{' '}{messure}</Text>
            </Text>
        );
    }

    if (ended) {
        return (
            <Text size={size} weight={'semiBold'} textAlign={'center'} {...props}>
                <Text color='fade' tag='span' size={size}>Terminó</Text>
            </Text>
        );
    }

    return null;
};
