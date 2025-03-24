import {
    FormContainer,
    FormRadioGroup,
    SubmitButton,
} from "@consus/react-forms";
import { Button, mobileMediaQuery } from "@consus/react-ui";
import { Form, Formik, useFormikContext } from "formik";
import moment from "moment";
import * as Yup from 'yup';
import { Pokemon } from "../../../../../collections/collection.interface";
import { MonthEvent } from "../../monthEvent.interface";
import { EventBonusType, EventCommunityType, EventType, eventTypes } from "../../monthEvent.types";
import { getMonthEventHandler, renderEventType } from "../../monthEvent.utils";
import { LegendaryHourForm } from "../LegendaryHourForm/LegendaryHourForm";
import { mapEventPokemon, mapEventPokemons } from "../../../event.utils";
import styled from "styled-components";
import { history } from "../../../../../shared/history";
interface MonthEventFormProps {
    monthEvent?: MonthEvent,
    pokemons: Pokemon[],
    onSubmit: (values: any) => Promise<void>;
}

const eventPokemonSchema = Yup.object().shape({
    id: Yup.string().required(),
    description: Yup.string(),
    shinyAvailable: Yup.boolean(),
    shinyBoost: Yup.boolean(),
});

const validationSchema = () => Yup.object().shape({
    name: Yup.string(),
    startDate: Yup.date().required(),
    endDate: Yup.date().required(),
    type: Yup.string().required().oneOf(eventTypes),
    pokemons: Yup.array().of(eventPokemonSchema),
    communityType: Yup.string().oneOf(Object.values(EventCommunityType)),
    bonuses: Yup.array().of(
        Yup.object().shape({
            type: Yup.string().required(),
            multiplier: Yup.number().required()
        })
    ),
    fieldResearches: Yup.array().of(
        Yup.object().shape({
            pokemon: eventPokemonSchema,
            research: Yup.string()
        })
    ),
    raids: Yup.array().of(
        Yup.object().shape({
            pokemon: eventPokemonSchema,
            level: Yup.number().integer().min(1).max(6)
        })
    ),
    eggs: Yup.array().of(
        Yup.object().shape({
            pokemon: eventPokemonSchema,
            kms: Yup.number().oneOf([2, 5, 7, 10, 12])
        })
    ),
    incense: Yup.array().of(
        Yup.object().shape({
            pokemon: eventPokemonSchema,
        })
    ),
    lure: Yup.array().of(
        Yup.object().shape({
            pokemon: eventPokemonSchema,
        })
    ),
    wilds: Yup.array().of(
        Yup.object().shape({
            pokemon: eventPokemonSchema,
        })
    ),
    snapshots: Yup.array().of(
        Yup.object().shape({
            pokemon: eventPokemonSchema,
        })
    )
});

const CreateAnotherButton = styled(Button)`
    color: ${props => props.theme.colors.primary.normal};

    &:hover {
        transition: all 0.3s ease;
        color: white;
        background-color: ${props => props.theme.colors.primary.normal};
    }
`;

const ButtonContainer = styled.div`
    display: flex;
    gap: ${props => props.theme.spacing.sm}px;
    margin-left: auto;

    div.center {
        margin: 0;
    }

    ${mobileMediaQuery} {
        margin-left: 0;
        flex-direction: column;
    }
`;

const initialValues = (monthEvent?: MonthEvent, pokemons: Pokemon[] = []) => {
    const mapEventPokemonCb = mapEventPokemon(pokemons);


    return {
        name: monthEvent?.name || '',
        startDate: monthEvent?.startDate ? new Date(monthEvent?.startDate) : moment().hour(18).minute(0).toDate(),
        endDate: monthEvent?.endDate ? new Date(monthEvent?.endDate) : moment().hour(19).minute(0).toDate(),
        type: monthEvent?.type || '',
        pokemons: mapEventPokemons(monthEvent?.pokemons || [], pokemons),
        communityType: monthEvent?.communityType || '',
        bonuses: monthEvent?.bonuses || [],
        fieldResearches: (monthEvent?.fieldResearches || []).map(fieldResearch => ({
            ...fieldResearch,
            pokemon: mapEventPokemonCb(fieldResearch.pokemon)
        })),
        raids: (monthEvent?.raids || []).map(raid => ({
            ...raid,
            pokemon: mapEventPokemonCb(raid.pokemon)
        })),
        eggs: (monthEvent?.eggs || []).map(egg => ({
            ...egg,
            pokemon: mapEventPokemonCb(egg.pokemon)
        })),
        incense: mapEventPokemons(monthEvent?.incense || [], pokemons),
        lure: mapEventPokemons(monthEvent?.lure || [], pokemons),
        wilds: mapEventPokemons(monthEvent?.wilds || [], pokemons),
        snapshots: mapEventPokemons(monthEvent?.snapshots || [], pokemons)
    }
};

const InnerForm = ({ pokemons }: { pokemons: Pokemon[] }) => {
    const { values, submitForm, isSubmitting, setFieldValue } = useFormikContext<MonthEvent>();
    const handler = getMonthEventHandler(values.type);

    const handleSaveAndCreateAnother = () => {
        setFieldValue('noRedirect', true);
        submitForm();
    }

    return <Form>
        <FormContainer>
            <FormRadioGroup
                name={`type`}
                label="Tipo de evento"
                options={eventTypes}
                render={renderEventType}
            />
            {
                values.type && handler && (
                    <handler.FormComponent
                        pokemons={pokemons}
                    />
                )
            }
            <ButtonContainer>
                <CreateAnotherButton variant='secontary' type='button' onClick={handleSaveAndCreateAnother} disabled={isSubmitting}>Guardar y crear otro</CreateAnotherButton>
                <SubmitButton>Guardar Eventos del mes</SubmitButton>
            </ButtonContainer>
        </FormContainer>
    </Form>
}

export const MonthEventForm = ({
    monthEvent,
    pokemons,
    onSubmit,
}: MonthEventFormProps) => {
    const handleSubmit = async (formValues: any, { setSubmitting, resetForm, setFieldValue }: any) => {
        const handler = getMonthEventHandler(formValues.type);
        const noRedirect = formValues.noRedirect;
        delete formValues.noRedirect;
        const values = handler.getSubmitValues(formValues);
        setSubmitting(true);
        try {
            await onSubmit(values);
            if (noRedirect) {
                resetForm();
                setFieldValue('type', formValues.type);
                setFieldValue('startDate', moment(formValues.startDate).add(1, 'week').toDate());
                setFieldValue('endDate', moment(formValues.endDate).add(1, 'week').toDate());
            } else {
                history.push(`/go/eventos-del-mes`);
            }
        } catch (e) {
            setSubmitting(false);
            console.error(e);
        }
        setSubmitting(false);
    }

    return (
        <Formik
            initialValues={initialValues(monthEvent, pokemons)}
            validationSchema={validationSchema()}
            enableReinitialize={false}
            onSubmit={handleSubmit}
        >
            {({ }) => <>
                <InnerForm pokemons={pokemons} />
                {/* {JSON.stringify(values)} */}
                {/* {JSON.stringify(errors)} */}
            </>}
        </Formik>
    );
};
