import {Button, LoaderWrapper, Text} from "@consus/react-ui-v2"
import {Form, Formik} from "formik"
import * as Yup from 'yup';
import PropTypes from 'prop-types';
import {FormInput, StandardValidations} from "@consus/react-forms-v2";
import styled from '@emotion/styled';
import {Provider} from "../provider.interface";

/** @jsxImportSource @emotion/react */
const Container = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  grid-gap: ${({theme}: any) => theme.spacing.md}px;
`

interface ProviderFormsProps {
    provider?: any;
    onSubmit: (values: any) => Promise<void>;
}

const validationSchema = () => Yup.object().shape({});
const initialValues = (provider: any = {}) => {
    console.log(provider);
    return ({...provider})
};

export const ProviderForm = ({
                                 provider,
                                 onSubmit,
                             }: ProviderFormsProps) => {
    const handleSubmit = async (values: any, {resetForm, setSubmitting}: any) => {
        setSubmitting(true);
        try {
            await onSubmit(values);
            resetForm();
        } catch (e) {
            setSubmitting(false);
            console.error(e);
        }
        setSubmitting(false);
    }

    return <Formik
        initialValues={initialValues(provider)}
        validationSchema={validationSchema()}
        enableReinitialize={true}
        onSubmit={handleSubmit}
    >
        {({
              handleSubmit,
              isSubmitting,
          }) => (
            <Form>
                <Container>
                    <Text size={'md'} weight={'semiBold'}>{!provider ? 'Nuevo Proveedor' : 'Editar Proveedor'}</Text>
                    <FormInput label={'Nombre'} name={'name'}/>
                    <FormInput label={'Pagina de búsqueda'} name={'searchPage'}/>
                    <LoaderWrapper loading={isSubmitting} center={true}>
                        <Button type={'submit'} onClick={handleSubmit}>Guardar</Button>
                    </LoaderWrapper>
                </Container>
            </Form>
        )}
    </Formik>
}
