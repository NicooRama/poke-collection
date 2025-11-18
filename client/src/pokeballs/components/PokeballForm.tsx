import { Button, LoaderWrapper, Text } from '@consus/react-ui';
import { Form, Formik } from 'formik';
import * as Yup from 'yup';
import { FormInput } from '@consus/react-forms';
import styled from 'styled-components';

const Container = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  grid-gap: ${({ theme }: any) => theme.spacing.md}px;
`;

interface PokeballFormProps {
    pokeball?: any;
    onSubmit: (values: any) => Promise<void>;
}

const validationSchema = () =>
    Yup.object().shape({
        name: Yup.string().required('El nombre es obligatorio'),
        key: Yup.string().required('La clave es obligatoria'),
        image: Yup.string().required('La imagen es obligatoria'),
    });

const initialValues = (pokeball: any = {}) => {
    return { ...pokeball };
};

export const PokeballForm = ({ pokeball, onSubmit }: PokeballFormProps) => {
    const handleSubmit = async (values: any, { resetForm, setSubmitting }: any) => {
        setSubmitting(true);
        try {
            await onSubmit(values);
            resetForm();
        } catch (e) {
            setSubmitting(false);
            console.error(e);
        }
        setSubmitting(false);
    };

    return (
        <Formik
            initialValues={initialValues(pokeball)}
            validationSchema={validationSchema()}
            enableReinitialize={true}
            onSubmit={handleSubmit}
        >
            {({ handleSubmit, isSubmitting }) => (
                <Form>
                    <Container>
                        <Text size={'md'} weight={'semiBold'}>
                            {!pokeball ? 'Nueva Pokeball' : 'Editar Pokeball'}
                        </Text>
                        <FormInput label={'Nombre'} name={'name'} />
                        <FormInput label={'Clave'} name={'key'} />
                        <FormInput label={'Imagen'} name={'image'} />
                        <LoaderWrapper loading={isSubmitting} center={true}>
                            <Button type={'submit'} onClick={handleSubmit}>
                                Guardar
                            </Button>
                        </LoaderWrapper>
                    </Container>
                </Form>
            )}
        </Formik>
    );
};
