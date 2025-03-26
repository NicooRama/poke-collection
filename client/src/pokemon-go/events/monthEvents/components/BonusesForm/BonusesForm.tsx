import { FieldArray, useFormikContext } from "formik";
import { MonthEvent } from "../../monthEvent.interface";
import { FormContainer, FormInput } from "@consus/react-forms";
import { Text, Button, GridContainer, TrashButton } from "@consus/react-ui";
import { eventBonusTypes, renderBonusType } from "../../monthEvent.utils";
import { MonthEventFormSelect } from "../MonthEventForm.layout";
import styled from "styled-components";

const StyledFormInput = styled(FormInput)`
    width: 100%;
`

export interface BonusesFormProps {
    name?: string;
}

export const BonusesForm = ({ name = "bonuses" }: BonusesFormProps) => {
    const { values } = useFormikContext<MonthEvent>();
    const bonuses = values[name];

    return (
        <FormContainer>
            <Text>Bonus</Text>
            <FieldArray name={name}>
                {({ push, remove }) => (
                    <>
                        {bonuses.map((_, index) => (
                            <GridContainer key={index} columns={'1fr auto auto auto'} mobile={{columns: '1fr' }} align="center">
                                <MonthEventFormSelect 
                                    name={`${name}.${index}.type`} 
                                    options={eventBonusTypes} 
                                    render={renderBonusType}
                                    placeholder={'Tipo'} 
                                />
                                <Text textAlign='center'>x</Text>
                                <StyledFormInput 
                                    name={`${name}.${index}.multiplier`}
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
    );
} 