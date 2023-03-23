import {Button, fontAwesomeToIcon, FormFrame, LoaderWrapper} from "@consus/react-ui-v2"
import {Form, Formik} from "formik"
import * as Yup from 'yup';
import styled from '@emotion/styled';
import {FormInput, FormSelect, FormTextArea, StandardValidations} from "@consus/react-forms-v2";
import {faEnvelope} from "@fortawesome/free-regular-svg-icons";

/** @jsxImportSource @emotion/react */
const Container = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  grid-gap: ${({theme}: any) => theme.spacing.md}px;
`

interface ContactFormProps {
    email?: string;
    onSubmit: (values: any) => Promise<void>;
    reasons: string[];
}

const validationSchema = () => Yup.object().shape({
    email: StandardValidations.mail(),
    reason: Yup.string().required('Debe ingresar un motivo de contacto'),
    description: Yup.string().required('Debe ingresar una descripción')
});
const initialValues = (email = '') => ({
    email,
    reason: '',
    description: '',
});

export const ContactForm = ({
                                email,
                                onSubmit,
                                reasons,
                            }: ContactFormProps) => {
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
        initialValues={initialValues(email)}
        validationSchema={validationSchema()}
        enableReinitialize={true}
        onSubmit={handleSubmit}
    >
        {({
              handleSubmit,
              isSubmitting,
          }) => (
            <FormFrame icon={fontAwesomeToIcon(faEnvelope)}>
                <Form>
                    <Container>
                        <FormInput name={'email'} disabled={!!email} label={'Tu corréo electrónico'}/>
                        <FormSelect name={'reason'}
                                    label={'Motivo del contacto'}
                                    options={reasons}
                        />
                        <FormTextArea name={'description'}
                                   placeholder={'Sea lo mas breve y preciso posible'}
                                   label={'Descripcion'}
                                   maxLength={1000}/>
                        <LoaderWrapper loading={isSubmitting} center={true}>
                            <Button type={'submit'} onClick={handleSubmit}>Enviar</Button>
                        </LoaderWrapper>
                    </Container>
                </Form>
            </FormFrame>
        )}
    </Formik>
}
