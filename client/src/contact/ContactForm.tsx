import {Button, fontAwesomeToIcon, FormFrame, LoaderWrapper} from "@consus/react-ui"
import {Form, Formik} from "formik"
import * as Yup from 'yup';
import {FormInput, FormSelect, FormTextArea, StandardValidations} from "@consus/react-forms";
import {faEnvelope} from "@fortawesome/free-regular-svg-icons";
import styles from './ContactForm.module.css';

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
        {({              isSubmitting,
          }) => (
            <FormFrame icon={fontAwesomeToIcon(faEnvelope)}>
                <Form>
                    <div className={styles.container}>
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
                            <Button type={'submit'}>Enviar</Button>
                        </LoaderWrapper>
                    </div>
                </Form>
            </FormFrame>
        )}
    </Formik>
}
