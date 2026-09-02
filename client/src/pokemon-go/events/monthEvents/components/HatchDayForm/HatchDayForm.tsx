import { FormContainer } from '@consus/react-forms';
import moment from 'moment';
import EggIcon from '../../../../../../public/assets/go/others/egg.png';
import { Pokemon } from '../../../../../collections/collection.interface';
import { EventDateInputs } from '../EventDateInputs';
import { MonthEventPokemonsForm } from '../MonthEventPokemonsForm/MonthEventPokemonsForm';
import { SectionContainer, MonthEventFormSelect } from '../MonthEventForm.layout';
import { eggLevels } from '../../../event.utils';
import { useThreeHoursEvent } from '../../hooks/useThreeHoursEvent';

export interface HatchDayFormProps {
    "data-testid"?: string;
    pokemons: Pokemon[];
}

export const HatchDayForm = ({ pokemons, ...props }: HatchDayFormProps) => {
    useThreeHoursEvent();

    return (
        <FormContainer data-testid={"hatch-day-form"} {...props}>
            <EventDateInputs />
            <SectionContainer>
                <MonthEventPokemonsForm 
                    name="eggs" 
                    icon={EggIcon} 
                    pokemons={pokemons}
                >
                    {({index}) => (
                        <MonthEventFormSelect 
                            name={`eggs.${index}.kms`} 
                            options={eggLevels} 
                            placeholder={'Kilómetros'} 
                        />
                    )}
                </MonthEventPokemonsForm>
            </SectionContainer>
        </FormContainer>
    );
}; 