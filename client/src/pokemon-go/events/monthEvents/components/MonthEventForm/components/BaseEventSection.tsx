import React from 'react';
import { EventChecklistFormSection } from "../../../../components/EventChecklistFormSection/EventChecklistFormSection";
import { Pokemon } from "../../../../../../collections/collection.interface";
import { FlexContainer } from "@consus/react-ui";
import { InlineFormDateInput } from '../../../../../../lib/@consus/react-forms/InlineFormDateInput';
import { EventType } from '../../../monthEvent.types';

interface BaseEventSectionProps {
    name: string;
    pokemons: Pokemon[];
    type: EventType;
    title: string;
    addDescription: string;
    itemGenerator: () => any;
    children?: (index: number) => React.ReactNode;
}

export const BaseEventSection: React.FC<BaseEventSectionProps> = ({
    name,
    type,
    title,
    addDescription,
    itemGenerator,
    children
}) => {
    return (
        <EventChecklistFormSection 
            title={title}
            name={name}
            addDescription={addDescription}
            itemGenerator={() => ({...itemGenerator(), type})}
        >
            {({index}) => (
                <FlexContainer direction={'column'}>
                    <InlineFormDateInput 
                        name={`${name}.${index}.startDate`}
                        label="Fecha inicio"
                    />
                    <InlineFormDateInput 
                        name={`${name}.${index}.endDate`}
                        label="Fecha fin"
                    />
                    {children && children(index)}
                </FlexContainer>
            )}
        </EventChecklistFormSection>
    );
}; 