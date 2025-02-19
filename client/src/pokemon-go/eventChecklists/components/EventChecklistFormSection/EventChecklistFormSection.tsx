import React from 'react';


import styled from 'styled-components';
import {EventPokemonsForm} from "../EventPokemonsForm/EventPokemonsForm";
import {emptyRaid} from "../../eventChecklist.utils";
import {GridContainer, FlexContainer, Divider, NewEntityCard, Text, TrashButton} from '@consus/react-ui'
import {FormRadioGroup} from '@consus/react-forms'
import { FieldArray, getIn } from 'formik';

const SectionContainer = styled(FlexContainer)`
    border: 1px solid rgb(224, 224, 224);
    border-radius: ${({theme}) => theme.borderRadius}px;
    padding: ${({theme}) => theme.spacing.sm}px;
`

const StyledTrashButton = styled(TrashButton)`
    display: flex;
    height: auto;
`

export interface EventChecklistFormSectionProps {
    title: string;
    name: string;
    addDescription: string;
    itemGenerator: () => any;
    "data-testid"?: string;
    children: any;
}

export const EventChecklistFormSection = ({title, name, addDescription, itemGenerator, children}: EventChecklistFormSectionProps) => {
    return (<SectionContainer direction={'column'}>
        <Text size={'sm'} weight={'semiBold'}>{title}</Text>
        <FieldArray name={name}>
            {({form, push, remove}) => (
                <FlexContainer direction={'column'}>
                    {
                        getIn(form.values, name)?.map((_: any, index: number) => (
                            <FlexContainer direction={'column'} key={index}>
                                <GridContainer columns={'auto 1fr'} align={'center'}>
                                    <StyledTrashButton onClick={() => remove(index)}/>
                                    {children({index})}
                                </GridContainer>
                                <Divider/>
                            </FlexContainer>
                        ))
                    }
                    <NewEntityCard description={addDescription} onClick={() => push(itemGenerator())}/>
                </FlexContainer>
            )}
        </FieldArray>
    </SectionContainer>)
};
