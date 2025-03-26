import { useFormikContext } from "formik";
import { MonthEvent } from "../../monthEvent.interface";
import { Pokemon } from "../../../../../collections/collection.interface";
import { EventDateInputs } from "../EventDateInputs";
import { MonthEventPokemonsForm } from "../MonthEventPokemonsForm/MonthEventPokemonsForm";
import { eggLevels, raidLevels } from "../../../event.utils";
import { SectionContainer, MonthEventFormSelect } from "../MonthEventForm.layout";
import { FormContainer, FormInput } from "@consus/react-forms";
import RaidImage from "../../../../../collections/assets/raid.png";
import WildIcon from '../../../../../../public/assets/go/others/wild.png';
import EggIcon from '../../../../../../public/assets/go/others/egg.png';
import IncenseIcon from '../../../../../../public/assets/go/others/incense.png';
import LureIcon from '../../../../../../public/assets/go/others/lure.png';
import FieldResearchIcon from '../../../../../../public/assets/go/others/fieldResearch.png';
import { newEventPokemon } from "../../../eventChecklists/eventChecklist.utils";
import styled from "styled-components";
import { BonusesForm } from "../BonusesForm/BonusesForm";
import moment from "moment";
import { useEffect } from "react";

const StyledFormInput = styled(FormInput)`
    width: 100%;
`

export interface WeekEventFormProps {
    pokemons: Pokemon[];
}

export const WeekEventForm = ({ pokemons }: WeekEventFormProps) => {
    const { values, setFieldValue } = useFormikContext<MonthEvent>();

    useEffect(() => {
        setFieldValue('startDate', moment().hour(10).minute(0).second(0).toDate());
    }, []);
    
    useEffect(() => {
        if (values.startDate) {
            setFieldValue('endDate', moment(values.startDate).add(3, 'days').add(10, 'hours').toDate());
        }
    }, [values.startDate]);

    return <FormContainer>
        <FormInput label={"Nombre"} name={"name"}/>
        <EventDateInputs />
        <SectionContainer>
            <BonusesForm />
        </SectionContainer>
        <SectionContainer>
            <MonthEventPokemonsForm 
                name="wilds" 
                pokemons={pokemons}
                icon={WildIcon}
                pokemonGenerator={newEventPokemon}
                pokemonAccessor=""
            />
        </SectionContainer>
        <SectionContainer>
            <MonthEventPokemonsForm 
                name="incense" 
                pokemons={pokemons}
                icon={IncenseIcon}
                pokemonGenerator={newEventPokemon}
                pokemonAccessor=""
            />
        </SectionContainer>
        <SectionContainer>
            <MonthEventPokemonsForm name={"raids"} icon={RaidImage} pokemons={pokemons}>
                {({index}) => (
                    <MonthEventFormSelect name={`raids.${index}.level`} options={raidLevels} placeholder={'Nivel'} />
                )}
            </MonthEventPokemonsForm>
        </SectionContainer>
        <SectionContainer>
            <MonthEventPokemonsForm name={"eggs"} icon={EggIcon} pokemons={pokemons}>
                {({index}) => (
                    <MonthEventFormSelect name={`eggs.${index}.kms`} options={eggLevels} placeholder={'Nivel'} />
                )}
            </MonthEventPokemonsForm>
        </SectionContainer>
        <SectionContainer>
            <MonthEventPokemonsForm 
                name="lure" 
                pokemons={pokemons}
                icon={LureIcon}
                pokemonGenerator={newEventPokemon}
                pokemonAccessor=""
            />
        </SectionContainer>
        <SectionContainer>
            <MonthEventPokemonsForm name={"fieldResearches"} icon={FieldResearchIcon} pokemons={pokemons}>
                {({index}) => (
                    <StyledFormInput name={`fieldResearches.${index}.research`} placeholder={'Investigación'} />
                )}  
            </MonthEventPokemonsForm>
        </SectionContainer>
    </FormContainer>
}
