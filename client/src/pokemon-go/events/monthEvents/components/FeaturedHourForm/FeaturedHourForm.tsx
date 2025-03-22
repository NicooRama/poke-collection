import { FormContainer, FormRadioGroup } from '@consus/react-forms';
import { useFormikContext } from 'formik';
import moment from 'moment';
import { useEffect } from 'react';
import { Pokemon } from '../../../../../collections/collection.interface';
import { MonthEvent } from '../../monthEvent.interface';
import { MonthEventPokemonsForm } from '../MonthEventPokemonsForm/MonthEventPokemonsForm';
import { EventDateInputs } from '../EventDateInputs';
import WildIcon from '../../../../../../public/assets/go/others/wild.png';
import { featuredHourBonuses, renderFeaturedHourBonus } from '../../monthEvent.utils';
import { newEventPokemon } from '../../../eventChecklists/eventChecklist.utils';
import { SectionContainer } from '../MonthEventForm.layout';


export interface FeaturedHourFormProps {
    "data-testid"?: string;
    pokemons: Pokemon[];
}

export const FeaturedHourForm = ({ pokemons, ...props }: FeaturedHourFormProps) => {
    const { values, setFieldValue, errors } = useFormikContext<MonthEvent>();

    useEffect(() => {
        if (values.startDate) {
            setFieldValue('endDate', moment(values.startDate).add(1, 'hours').toDate());
        }
    }, [values.startDate])

    useEffect(() => {
        setFieldValue('bonuses.0.multiplier', 2);
    }, [values.bonuses[0]?.type])

    return (<FormContainer data-testid={"featured-hour-form"}
        {...props}>
        <EventDateInputs />
        <FormRadioGroup 
            name="bonuses.0.type" 
            options={featuredHourBonuses} 
            placeholder={'Tipo de bonus'} 
            render={renderFeaturedHourBonus}
        />
        <SectionContainer>
            <MonthEventPokemonsForm 
                name="pokemons" 
                pokemons={pokemons}
                icon={WildIcon}
                pokemonGenerator={newEventPokemon}
                pokemonAccessor=""
            />
        </SectionContainer>
    </FormContainer>)
}; 