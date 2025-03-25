import React from 'react';


import styled from 'styled-components';
import { MonthEvent } from '../../monthEvent.interface';
import { FlexContainer, Text, Card, mobileMediaQuery, Divider } from "@consus/react-ui";
import { PokemonPreviewsList } from '../../../components/PokemonPreviewsList/PokemonPreviewsList';
import WildIcon from '../../../../../../public/assets/go/others/wild.png';
import EggIcon from '../../../../../../public/assets/go/others/egg.png';
import PokemonIcon from '../../../../../../public/assets/go/others/pokemon.png';
import IncenseIcon from '../../../../../../public/assets/go/others/incense.png';
import LureIcon from '../../../../../../public/assets/go/others/lure.png';
import FieldResearchIcon from '../../../../../../public/assets/go/others/fieldResearch.png';
import RaidIcon from '../../../../../collections/assets/raid.png';
import { Pokemon } from '../../../../../collections/collection.interface';
import { WeekEventCardSection } from '../WeekEventCardSection/WeekEventCardSection';
import { If } from '@consus/react-ui';
import { StrUtils } from '@consus/js-utils';
import moment from 'moment';
import { EventDateCountdown } from '../../../components/EventDateCountdown/EventDateCountdown';

const Title = styled(Text)`
    ${mobileMediaQuery} {
        text-align: center;
    }
`

const DateContainer = styled(FlexContainer)`
    ${mobileMediaQuery} {
        display: none;
    }
`

const DateDivider = styled(Divider)`
    align-self: normal;
    ${mobileMediaQuery} {
        display: none;
    }
`

const DateInformationContainer = styled(FlexContainer)`
    margin-left: auto;
`

export interface WeekEventCardProps {
    monthEvent: MonthEvent;
    pokemons: Pokemon[];
    "data-testid"?: string;
}

export const WeekEventCard = ({ monthEvent, pokemons, ...props }: WeekEventCardProps) => {
    return (<Card data-testid={"week-event-card"}
        {...props}>
        <FlexContainer direction='column' gap='xs'>
            <FlexContainer align='center'>
                <Title size='md' weight='bold'>{monthEvent.name}</Title>
                <DateInformationContainer align='center'>
                    <EventDateCountdown monthEvent={monthEvent} />
                    <DateDivider orientation='vertical' />
                    <DateContainer align='center' gap='xxs'>
                        <Text>{StrUtils.firstCapitalize(moment(monthEvent.startDate).format('dddd DD [a las] HH:mm'))}</Text>
                        <Text> - </Text>
                        <Text>{StrUtils.firstCapitalize(moment(monthEvent.endDate).format('dddd DD [a las] HH:mm'))}</Text>
                    </DateContainer>
                </DateInformationContainer>
            </FlexContainer>
            <Divider />
            <FlexContainer direction='column' gap='md'>
                <If condition={monthEvent.pokemons.length > 0}>
                    <WeekEventCardSection
                        eventPokemons={monthEvent.pokemons}
                        pokemons={pokemons}
                        icon={PokemonIcon}
                        title='Pokemons'
                    />
                </If>
                <If condition={monthEvent.wilds.length > 0}>
                    <WeekEventCardSection
                        eventPokemons={monthEvent.wilds}
                        pokemons={pokemons}
                        icon={WildIcon}
                        title='Wilds'
                    />
                </If>
                <If condition={monthEvent.incense.length > 0}>
                    <WeekEventCardSection
                        eventPokemons={monthEvent.incense}
                        pokemons={pokemons}
                        icon={IncenseIcon}
                        title='Incense'
                    />
                </If>
                <If condition={monthEvent.raids.length > 0}>
                    <WeekEventCardSection
                        eventPokemons={monthEvent.raids.map(r => r.pokemon)}
                        pokemons={pokemons}
                        icon={RaidIcon}
                        title='Raids'
                    />
                </If>
                <If condition={monthEvent.eggs.length > 0}>
                    <WeekEventCardSection
                        eventPokemons={monthEvent.eggs.map(e => e.pokemon)}
                        pokemons={pokemons}
                        icon={EggIcon}
                        title='Eggs'
                    />
                </If>
                <If condition={monthEvent.fieldResearches.length > 0}>
                    <WeekEventCardSection
                        eventPokemons={monthEvent.fieldResearches.map(fr => fr.pokemon)}
                        pokemons={pokemons}
                        icon={FieldResearchIcon}
                        title='Field Research'
                    />
                </If>
                <If condition={monthEvent.lure.length > 0}>
                    <WeekEventCardSection
                        eventPokemons={monthEvent.lure}
                        pokemons={pokemons}
                        icon={LureIcon}
                        title='Lure'
                    />
                </If>
            </FlexContainer>
        </FlexContainer>
    </Card>)
};
