import { FormContainer, FormRadioGroup } from '@consus/react-forms';
import { useFormikContext } from 'formik';
import moment from 'moment';
import { useEffect } from 'react';
import { Pokemon } from '../../../../../collections/collection.interface';
import { MonthEvent } from '../../monthEvent.interface';
import { EventDateInputs } from '../EventDateInputs';
import { MonthEventPokemonsForm } from '../MonthEventPokemonsForm/MonthEventPokemonsForm';
import { MonthEventFormSelect, SectionContainer } from '../MonthEventForm.layout';
import PokemonIcon from '../../../../../../public/assets/go/others/pokemon.png';
import { communityDayTypes, renderCommunityDay } from '../../monthEvent.utils';
import { BonusesForm } from '../BonusesForm/BonusesForm';
import EggIcon from '../../../../../../public/assets/go/others/egg.png';
import { eggLevels } from '../../../event.utils';
import { newEventPokemon } from '../../../eventChecklists/eventChecklist.utils';
import { useThreeHoursEvent } from '../../hooks/useThreeHoursEvent';


export interface CommunityDayFormProps {
    "data-testid"?: string;
    pokemons: Pokemon[];
}

export const CommunityDayForm = ({ pokemons, ...props }: CommunityDayFormProps) => {
    useThreeHoursEvent();

    return (
        <FormContainer data-testid={"community-day-form"} {...props}>
            <EventDateInputs />
            <FormRadioGroup
                label='Tipo'
                name="communityType" 
                options={communityDayTypes} 
                render={renderCommunityDay}
            />
            <SectionContainer>
                <MonthEventPokemonsForm 
                    name="pokemons" 
                    icon={PokemonIcon} 
                    pokemons={pokemons}
                    pokemonGenerator={newEventPokemon}
                    pokemonAccessor=""
                />
            </SectionContainer>
            <SectionContainer>
                <BonusesForm />
            </SectionContainer>
            <SectionContainer>
            <MonthEventPokemonsForm name={"eggs"} icon={EggIcon} pokemons={pokemons}>
                {({index}) => (
                    <MonthEventFormSelect name={`eggs.${index}.kms`} options={eggLevels} placeholder={'Nivel'} />
                )}
            </MonthEventPokemonsForm>
        </SectionContainer>
        </FormContainer>
    );
}; 