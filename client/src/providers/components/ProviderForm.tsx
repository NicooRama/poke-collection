import {Button, LoaderWrapper, Text} from "@consus/react-ui"
import {Form, Formik} from "formik"
import * as Yup from 'yup';
import {FormInput} from "@consus/react-forms";
import styles from './ProviderForm.module.css';

interface ProviderFormsProps {
    provider?: any;
    onSubmit: (values: any) => Promise<void>;
}

const validationSchema = () => Yup.object().shape({});
const initialValues = (provider: any = {}) => {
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
        {({              isSubmitting,
          }) => (
            <Form>
                <div className={styles.container}>
                    <Text size={'md'} weight={'semiBold'}>{!provider ? 'Nuevo Proveedor' : 'Editar Proveedor'}</Text>
                    <FormInput label={'Nombre'} name={'name'}/>
                    <FormInput label={'Pagina de búsqueda'} name={'searchPage'}/>
                    <LoaderWrapper loading={isSubmitting} center={true}>
                        <Button type={'submit'}>Guardar</Button>
                    </LoaderWrapper>
                </div>
            </Form>
        )}
    </Formik>
}
