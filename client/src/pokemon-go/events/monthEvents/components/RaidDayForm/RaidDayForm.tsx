import { FormContainer } from '@consus/react-forms';
import { useFormikContext } from 'formik';
import moment from 'moment';
import { useEffect } from 'react';
import RaidImage from '../../../../../collections/assets/raid.png';
import { Pokemon } from '../../../../../collections/collection.interface';
import { MonthEvent } from '../../monthEvent.interface';
import { EventDateInputs } from '../EventDateInputs';
import { MonthEventPokemonsForm } from '../MonthEventPokemonsForm/MonthEventPokemonsForm';
import { SectionContainer, MonthEventFormSelect } from '../MonthEventForm.layout';
import { raidLevels } from '../../../event.utils';
import { BonusesForm } from '../BonusesForm/BonusesForm';
import { useThreeHoursEvent } from '../../hooks/useThreeHoursEvent';

export interface RaidDayFormProps {
    "data-testid"?: string;
    pokemons: Pokemon[];
}

export const RaidDayForm = ({ pokemons, ...props }: RaidDayFormProps) => {
    useThreeHoursEvent();

    return (
        <FormContainer data-testid={"raid-day-form"} {...props}>
            <EventDateInputs />
            <SectionContainer>
                <MonthEventPokemonsForm 
                    name="raids" 
                    icon={RaidImage} 
                    pokemons={pokemons}
                >
                    {({index}) => (
                        <MonthEventFormSelect 
                            name={`raids.${index}.level`} 
                            options={raidLevels} 
                            placeholder={'Nivel'} 
                        />
                    )}
                </MonthEventPokemonsForm>
            </SectionContainer>
        </FormContainer>
    );
}; 