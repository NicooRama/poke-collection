import { Button, LoaderWrapper, Text } from '@consus/react-ui';
import { Form, Formik } from 'formik';
import * as Yup from 'yup';
import { FormInput } from '@consus/react-forms';
import styles from './PokeballForm.module.css';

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
            {({isSubmitting }) => (
                <Form>
                    <div className={styles.container}>
                        <Text size={'md'} weight={'semiBold'}>
                            {!pokeball ? 'Nueva Pokeball' : 'Editar Pokeball'}
                        </Text>
                        <FormInput label={'Nombre'} name={'name'} />
                        <FormInput label={'Clave'} name={'key'} />
                        <FormInput label={'Imagen'} name={'image'} />
                        <LoaderWrapper loading={isSubmitting} center={true}>
                            <Button type={'submit'}>
                                Guardar
                            </Button>
                        </LoaderWrapper>
                    </div>
                </Form>
            )}
        </Formik>
    );
};
