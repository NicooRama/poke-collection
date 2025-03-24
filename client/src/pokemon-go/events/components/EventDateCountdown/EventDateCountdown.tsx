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

    if (!started && !ended) {
        return (
            <Text size={size} weight={'semiBold'} textAlign={'center'} {...props}>
                <Text color='fade' tag='span' size={size}>{short ? 'En ' : 'Empieza en '}</Text>
                {moment(monthEvent.startDate).diff(moment(), 'days')}
                <Text color='fade' tag='span' size={size}>&nbsp;dias</Text>
            </Text>
        );
    }

    if (started && !ended) {
        return (
            <Text size={size} weight={'semiBold'} textAlign={'center'} {...props}>
                <Text color='fade' tag='span' size={size}>Termina en </Text>
                {moment(monthEvent.endDate).diff(moment(), 'days')}
                <Text color='fade' tag='span' size={size}> dias</Text>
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
