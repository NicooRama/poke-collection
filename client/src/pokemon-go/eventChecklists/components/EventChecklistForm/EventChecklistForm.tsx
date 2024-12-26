import {Button, LoaderWrapper, Text} from "@consus/react-ui"
import {Form, Formik} from "formik"
import * as Yup from 'yup';
import PropTypes from 'prop-types';
import {FormInput, StandardValidations, SubmitButton, FormContainer} from "@consus/react-forms";
import styled from 'styled-components';
import { EventChecklist } from "../../eventChecklist.interface";

interface EventChecklistFormProps {
eventChecklist?: EventChecklist,
onSubmit: (values: any) => Promise<void>;
    }

    const validationSchema = () => Yup.object().shape({
    key: Yup.string().required(),
    name: Yup.string().required(),
    });
    const initialValues = () => ({
    key: '',
    name: '',
    });

    export const EventChecklistForm = ({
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
            initialValues={initialValues()}
            validationSchema={validationSchema()}
            enableReinitialize={true}
            onSubmit={handleSubmit}
    >
        {() => (
        <Form>
            <FormContainer>
                <FormInput name="key" label="Key" />
                <FormInput name="name" label="Name" />
                <SubmitButton>Guardar Checklist de evento</SubmitButton>
            </FormContainer>
        </Form>
        )}
    </Formik>
    }
