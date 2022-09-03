import {Button, fontAwesomeToIcon, LoaderWrapper} from "@consus/react-ui-v2"
import {Form, Formik} from "formik"
import * as Yup from 'yup';
import {FormInput} from "@consus/react-forms-v2";
import styled from '@emotion/styled';
import {faLock} from "@fortawesome/free-solid-svg-icons";
import {FormFrame} from "../shared/components/FormFrame";
import {toast} from "react-toastify";

/** @jsxImportSource @emotion/react */
const Container = styled.div`
    display: grid;
    grid-template-columns: 1fr;
    grid-gap: ${({theme}: any) => theme.spacing.md}px;
`

interface AuthorizationFormProps {
    onSubmit: (values: any) => Promise<void>;
}

const validationSchema = () => Yup.object().shape({});
const initialValues = () => ({});

export const AuthorizationForm = ({
                                      onSubmit,
                                  }: AuthorizationFormProps) => {
    const handleSubmit = async (values: any, {setSubmitting}: any) => {
        setSubmitting(true);
        try {
            await onSubmit(values);
        } catch (e) {
            setSubmitting(false);
            toast.error('Ha ocurrido un error inesperado');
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
        {({
              handleSubmit,
              isSubmitting,
          }) => (
            <FormFrame icon={fontAwesomeToIcon(faLock)}>
                <Form>
                    <Container>
                        <FormInput name={'apiKey'} label={'Contraseña'} type={'password'} />
                        <LoaderWrapper loading={isSubmitting} center={true}>
                            <Button type={'submit'} onClick={handleSubmit}>Guardar</Button>
                        </LoaderWrapper>
                    </Container>
                </Form>
            </FormFrame>
        )}
    </Formik>
}
