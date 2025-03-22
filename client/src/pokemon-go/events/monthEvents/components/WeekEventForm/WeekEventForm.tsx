import { FieldArray, useFormikContext } from "formik";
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
import { eventBonusTypes, renderBonusType } from "../../monthEvent.utils";
import { Text, Button } from "@consus/react-ui";
import { GridContainer } from "@consus/react-ui";
import { TrashButton } from "@consus/react-ui";

const StyledFormInput = styled(FormInput)`
    width: 100%;
`

export interface WeekEventFormProps {
    pokemons: Pokemon[];
}

export const WeekEventForm = ({ pokemons }: WeekEventFormProps) => {
    const { values, setFieldValue } = useFormikContext<MonthEvent>();

    return <FormContainer>
        <FormInput label={"Nombre"} name={"name"}/>
        <EventDateInputs />
        <SectionContainer>
            <FormContainer>
                <Text>Bonus</Text>
                <FieldArray name="bonuses">
                    {({ push, remove }) => (
                        <>
                            {values.bonuses.map((_, index) => (
                                <GridContainer key={index} columns={'1fr auto auto auto'} align="center">
                                    <MonthEventFormSelect 
                                        name={`bonuses.${index}.type`} 
                                        options={eventBonusTypes} 
                                        render={renderBonusType}
                                        placeholder={'Tipo'} 
                                    />
                                    <Text>x</Text>
                                    <StyledFormInput 
                                        name={`bonuses.${index}.multiplier`}
                                        type="number"
                                        placeholder={'Multiplicador'} 
                                    />
                                    <TrashButton type="button" onClick={() => remove(index)} />
                                </GridContainer>
                            ))}
                            <Button 
                                type="button" 
                                onClick={() => push({type: '', multiplier: 2})}
                                variant="tertiary"
                            >
                                Añadir bonus
                            </Button>
                        </>
                    )}
                </FieldArray>
            </FormContainer>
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
