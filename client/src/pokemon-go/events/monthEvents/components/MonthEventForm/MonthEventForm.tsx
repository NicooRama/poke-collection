import {Form, Formik} from "formik"
import * as Yup from 'yup';
import {
    FormDateInput,
    FormContainer,
    FormInput,
    SubmitButton,
    FormDateTimeInput,
    FormRadioGroup
} from "@consus/react-forms";
import {MonthEvent} from "../../monthEvent.interface";
import {EventPokemon} from "../../../eventChecklists/eventChecklist.interface";
import {EventChecklistFormSection} from "../../../components/EventChecklistFormSection/EventChecklistFormSection";
import {emptyRaid} from "../../../eventChecklists/eventChecklist.utils";
import {EventPokemonsForm} from "../../../components/EventPokemonsForm/EventPokemonsForm";
import {emptyLegendaryHour, renderFeaturedHourBonus} from "../../monthEvent.utils";
import {FlexContainer, GridContainer} from '@consus/react-ui';
import {Pokemon} from "../../../../../collections/collection.interface";
import styled from "styled-components";

interface MonthEventFormProps {
    monthEvent?: MonthEvent,
    pokemons: Pokemon[],
    onSubmit: (values: any) => Promise<void>;
}

// const FormContainer = styled.div`
//     display: flex;
//     flex-direction: column;
//     grid-gap: ${({theme}: any) => theme.spacing.md}px;
//     `

const SectionContent = styled(FlexContainer)`
`

const validationSchema = () => Yup.object().shape({
    key: Yup.string().required(),
    date: Yup.date().required(),
});
const initialValues = () => ({
    key: '',
    featuredHours: [],
    legendaryHours: [],
});

// export const generateHours = () => {
//     const times: string[] = [];
//     for (let i = 10; i < 24; i++) {
//         times.push(`${i.toString().padStart(2, '0')}:00`)
//     }
//     times.push('00:00');
//     return times;
// }


const featureHourBonus = ['exp', 'evolution', 'stardust', 'candy'];

// const hours = generateHours();

export const MonthEventForm = ({
    //@ts-ignore
                                   monthEvent,
                                   pokemons,
                                   onSubmit,
                               }: MonthEventFormProps) => {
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
        initialValues={initialValues()}
        validationSchema={validationSchema()}
        enableReinitialize={true}
        onSubmit={handleSubmit}
    >
        {() => (
            <Form>
                <FormContainer>
                    <FormDateInput name="month" label="Mes"
                                   dateFormat="MMMM 'de' yyyy"
                                   showMonthYearPicker/>
                    <FormInput name="key" label="Key"/>
                    <EventChecklistFormSection title={'Horas legendarias'} name={'legendaryHours'}
                                               addDescription={"Agregar hora legendaria"}
                                               itemGenerator={emptyLegendaryHour}
                    >
                        {
                            ({index}) => (
                                <SectionContent direction={'column'}>
                                    <FormDateInput name={`legendaryHours.${index}.startDate`}
                                                       label="Fecha de inicio"/>
                                    <EventPokemonsForm name={`legendaryHours.${index}.pokemons`} pokemons={pokemons}/>
                                </SectionContent>
                            )
                        }
                    </EventChecklistFormSection>
                    <EventChecklistFormSection title={'Horas destacadas'} name={'featureHours'}
                                               addDescription={"Agregar hora destacada"}
                                               itemGenerator={emptyLegendaryHour}
                    >
                        {
                            ({index}) => (
                                <SectionContent direction={'column'}>
                                    {/*<FormDateTimeInput name={`featureHours.${index}.startDate`}*/}
                                    {/*                   timeName={`featureHours.${index}.startDateTime`}*/}
                                    {/*                   timeOptions={hours}*/}
                                    {/*                   label="Fecha de inicio"/>*/}
                                    {/*<FormDateTimeInput name={`featureHours.${index}.endDate`}*/}
                                    {/*                   timeName={`featureHours.${index}.endDateTime`}*/}
                                    {/*                   timeOptions={hours}*/}
                                    {/*                   label="Fecha de fin"/>*/}
                                    <FormRadioGroup name={`featureHours.${index}.bonusType`} label={'Bonus'}
                                                    render={renderFeaturedHourBonus}
                                                    options={featureHourBonus}/>
                                    <EventPokemonsForm name={`featureHours.${index}.pokemons`} pokemons={pokemons}/>
                                </SectionContent>
                            )
                        }
                    </EventChecklistFormSection>
                    <SubmitButton>Guardar Eventos del mes</SubmitButton>
                </FormContainer>
            </Form>
        )}
    </Formik>
}
