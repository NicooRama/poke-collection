import {PlusButton, MinusButton, Divider, FlexContainer, GridContainer, NewEntityCard, Text, VerticalDivider} from "@consus/react-ui"
import {FieldArray, Form, Formik} from "formik"
import * as Yup from 'yup';
import {FormContainer, FormInput, FormRadioGroup, SubmitButton} from "@consus/react-forms";
import styled from 'styled-components';
import {EventChecklist, EventPokemon} from "../../eventChecklist.interface";
import {Pokemon} from "../../../../../collections/collection.interface";
import React from "react";
import {emptyCommons, emptyEgg, emptyRaid, newBiome} from "../../eventChecklist.utils";
import {EventPokemonsForm} from "../../../components/EventPokemonsForm/EventPokemonsForm";
import {EventChecklistFormSection} from "../../../components/EventChecklistFormSection/EventChecklistFormSection";

interface EventChecklistFormProps {
    pokemons: Pokemon[];
    eventChecklist?: EventChecklist,
    onSubmit: (values: any) => Promise<void>;
}

const SectionContainer = styled(FlexContainer)`
    border: 1px solid rgb(224, 224, 224);
    border-radius: ${({theme}) => theme.borderRadius}px;
    padding: ${({theme}) => theme.spacing.sm}px;
`

const eventPokemonsSchema = Yup.array().of(Yup.object().shape({
    id: Yup.string().required(),
    description: Yup.string(),
}));

const StyledFormInput = styled(FormInput)`
    width: 75px;
    text-align: center;
    
    input {
        text-align: center;
    }
`

const validationSchema = () => Yup.object().shape({
    key: Yup.string().required(),
    name: Yup.string().required(),
    commons: Yup.object().shape({
        pokemons: eventPokemonsSchema,
    }),
    biomes: Yup.array().of(Yup.object().shape({
        name: Yup.string().required(),
        schedules: Yup.array().of(Yup.array().of(Yup.string())),
        pokemons: eventPokemonsSchema,
    })),
    raids: Yup.array().of(Yup.object().shape({
        level: Yup.number().required(),
        schedules: Yup.array().of(Yup.array().of(Yup.string())),
        pokemons: eventPokemonsSchema,
    })),
    eggs: Yup.array().of(Yup.object().shape({
        km: Yup.number().required(),
        schedules: Yup.array().of(Yup.array().of(Yup.string())),
        pokemons: eventPokemonsSchema,
    })),
    unowns: Yup.object().shape({
        pokemons: eventPokemonsSchema,
    }),
});


const mapEventChecklistPokemons = (eventPokemons: EventPokemon[], pokemons: Pokemon[]) => {
    return eventPokemons.map(eventPokemon => ({
        id: eventPokemon.id,
        description: eventPokemon.description,
        //@ts-ignore
        pokemon: pokemons.find(poke => poke.id == eventPokemon.id)
    }));
};

const initialValues = (eventChecklist?: EventChecklist, pokemons: Pokemon[] = []) => {
    if(!eventChecklist) {
        return {
            key: '',
            name: '',
            commons: emptyCommons(),
            biomes: [],
            raids: [],
            eggs: [],
            unowns: emptyCommons(),
        }
    }

    return {
        key: eventChecklist.key,
        name: eventChecklist.name,
        commons: {
            pokemons: mapEventChecklistPokemons(eventChecklist.commons.pokemons, pokemons),
        },
        biomes: eventChecklist.biomes.map(
            biome => ({
                name: biome.name,
                schedules: biome.schedules,
                pokemons: mapEventChecklistPokemons(biome.pokemons, pokemons),
            })
        ),
        raids: eventChecklist.raids.map(
            raid => ({
                level: raid.level,
                pokemons: mapEventChecklistPokemons(raid.pokemons, pokemons),
            })
        ),
        eggs: eventChecklist.eggs.map(
            egg => ({
                km: egg.km,
                pokemons: mapEventChecklistPokemons(egg.pokemons, pokemons),
            })
        ),
        unowns: {
            pokemons: mapEventChecklistPokemons(eventChecklist.unowns.pokemons, pokemons),
        },
    }


}

const raidLevels = [1,3,4,5,6];
const eggLevels = [2,5,7,10,12];

export const EventChecklistForm = ({
                                       pokemons = [],
                                       eventChecklist,
                                       onSubmit,
                                   }: EventChecklistFormProps) => {
    const handleSubmit = async (values: any, {setSubmitting}: any) => {
        setSubmitting(true);
        try {
            await onSubmit(values);
        } catch (e) {
            setSubmitting(false);
            console.error(e);
        }
        setSubmitting(false);
    }

    return <Formik
        initialValues={initialValues(eventChecklist, pokemons)}
        validationSchema={validationSchema()}
        enableReinitialize={true}
        onSubmit={handleSubmit}
    >
        {({}) => (
            <Form>
                <FormContainer>
                    <SectionContainer direction={'column'}>
                        <FormInput name="name" label="Título"/>
                        <FormInput name="key" label="Identificador"/>
                    </SectionContainer>
                    <SectionContainer direction={'column'}>
                        <Text size={'sm'} weight={'semiBold'}>Generales</Text>
                        <EventPokemonsForm name={"commons.pokemons"} pokemons={pokemons}/>
                    </SectionContainer>
                    <EventChecklistFormSection title={'Biomes'} name={'biomes'}
                                               addDescription={"Agregar bioma"}
                                               itemGenerator={newBiome}
                    >
                        {
                            ({index}) => (
                                <FlexContainer direction={'column'}>
                                    <FormInput name={`biomes.${index}.name`} label={'Nombre'}/>
                                    <FieldArray name={`biomes.${index}.schedules`}>
                                        {({ push, pop, form }) => (
                                            <div>
                                                <FlexContainer align={'center'}>
                                                    <Text size={'sm'}>Horarios</Text>
                                                    {form.values.biomes[index].schedules.map((_, scheduleIndex) => (
                                                        <>
                                                            <FlexContainer key={scheduleIndex} align={'center'} gap={'xs'}>
                                                                <StyledFormInput name={`biomes.${index}.schedules.${scheduleIndex}[0]`} placeholder={'Inicio'}/>
                                                                <Text>-</Text>
                                                                <StyledFormInput name={`biomes.${index}.schedules.${scheduleIndex}[1]`} placeholder={'Fin'}/>
                                                            </FlexContainer>
                                                            <VerticalDivider />
                                                        </>
                                                    ))}
                                                    <PlusButton type="button" onClick={() => push(['', ''])} />
                                                    <MinusButton type="button" onClick={() => pop()} />
                                                </FlexContainer>
                                            </div>
                                        )}
                                    </FieldArray>
                                    <EventPokemonsForm name={`biomes.${index}.pokemons`} pokemons={pokemons}/>
                                </FlexContainer>
                            )
                        }
                    </EventChecklistFormSection>
                    <EventChecklistFormSection title={'Raids'} name={'raids'}
                                               addDescription={"Agregar raid"}
                                               itemGenerator={emptyRaid}
                    >
                        {
                            ({index}) => (
                                <FlexContainer direction={'column'}>
                                    <FormRadioGroup name={`raids.${index}.level`} label={'Nivel'}
                                                    options={raidLevels}/>
                                    <EventPokemonsForm name={`raids.${index}.pokemons`} pokemons={pokemons}/>
                                </FlexContainer>
                            )
                        }
                    </EventChecklistFormSection>
                    <EventChecklistFormSection title={'Eggs'} name={'eggs'}
                                               addDescription={"Agregar grupo de huevos"}
                                               itemGenerator={emptyEgg}
                    >
                        {
                            ({index}) => (
                                <FlexContainer direction={'column'}>
                                    <FormRadioGroup name={`eggs.${index}.km`} label={'KMs'} options={eggLevels}/>
                                    <EventPokemonsForm name={`eggs.${index}.pokemons`} pokemons={pokemons}/>
                                </FlexContainer>
                            )
                        }
                    </EventChecklistFormSection>
                    <SectionContainer direction={'column'}>
                        <Text size={'sm'} weight={'semiBold'}>Unowns</Text>
                        <EventPokemonsForm name={"unowns.pokemons"} pokemons={pokemons}/>
                    </SectionContainer>
                    <SubmitButton/>
                </FormContainer>
            </Form>
        )}
    </Formik>
}
