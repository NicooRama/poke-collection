import { FormContainer, FormSelect } from '@consus/react-forms';
import { useFormikContext } from 'formik';
import moment from 'moment';
import { useEffect } from 'react';
import RaidImage from '../../../../../collections/assets/raid.png';
import { Pokemon } from '../../../../../collections/collection.interface';
import { raidLevels } from '../../../event.utils';
import { MonthEvent } from '../../monthEvent.interface';
import { EventDateInputs } from '../EventDateInputs';
import { MonthEventPokemonsForm } from '../MonthEventPokemonsForm/MonthEventPokemonsForm';
import { SectionContainer, MonthEventFormSelect } from '../MonthEventForm.layout';


export interface LegendaryHourFormProps {
    "data-testid"?: string;
    pokemons: Pokemon[];
}

export const LegendaryHourForm = ({ pokemons, ...props }: LegendaryHourFormProps) => {
    const { values, setFieldValue } = useFormikContext<MonthEvent>();

    useEffect(() => {
        if (values.startDate) {
            setFieldValue('endDate', moment(values.startDate).add(1, 'hours').toDate());
        }
    }, [values.startDate])

    const name = 'raids';

    return (<FormContainer data-testid={"legendary-hour-form"}
        {...props}>
        <EventDateInputs />
        <SectionContainer>
            <MonthEventPokemonsForm name={name} icon={RaidImage} pokemons={pokemons}>
                {({index}) => (
                    <MonthEventFormSelect name={`${name}.${index}.level`} options={raidLevels} placeholder={'Nivel'} />
                )}
            </MonthEventPokemonsForm>
        </SectionContainer>
    </FormContainer>)
};

