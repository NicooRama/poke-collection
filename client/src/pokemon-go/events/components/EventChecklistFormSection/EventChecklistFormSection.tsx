import React from 'react';
import {Divider, NewEntityCard, Text, TrashButton} from "@consus/react-ui";
import {GridContainer, FlexContainer} from "../../../../lib/@consus/react-ui/legacy";
import { FieldArray, getIn } from 'formik';
import styles from './EventChecklistFormSection.module.css';

export interface EventChecklistFormSectionProps {
    title: string;
    name: string;
    addDescription: string;
    itemGenerator: () => any;
    "data-testid"?: string;
    children: any;
}

export const EventChecklistFormSection = ({title, name, addDescription, itemGenerator, children}: EventChecklistFormSectionProps) => {
    return (<FlexContainer className={styles.sectionContainer} direction={'column'}>
        <Text size={'sm'} weight={'semiBold'}>{title}</Text>
        <FieldArray name={name}>
            {({form, push, remove}) => (
                <FlexContainer direction={'column'}>
                    {
                        getIn(form.values, name)?.map((_: any, index: number) => (
                            <FlexContainer direction={'column'} key={index}>
                                <GridContainer columns={'auto 1fr'} align={'center'}>
                                    <TrashButton className={styles.styledTrashButton} onClick={() => remove(index)}/>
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
    </FlexContainer>)
};
