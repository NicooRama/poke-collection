import {Button, LoaderWrapper, Text} from "@consus/react-ui"
import {FormContainer, FormInput, FormRadioGroup, SubmitButton} from "@consus/react-forms"
import {Form, Formik} from "formik"
import * as Yup from 'yup';
import {Collection} from "../../collection.interface";
import styled from "styled-components";
import {numberToRoman} from "../../collection.utils";


const Container = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  grid-gap: ${({theme}: any) => theme.spacing.md}px;
`

interface CollectionFormProps {
    collection?: Collection,
    onSubmit: (values: any) => Promise<void>;
}

const validationSchema = () => Yup.object().shape({});
const initialValues = (collection?: Collection) => collection || ({
    name: '',
    description: '',
    generation: 9,
});

const generations = [1,2,3,4,5,6,7,8,9]

export const CollectionForm = ({
                                collection,
                                onSubmit,
                            }: CollectionFormProps) => {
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
        initialValues={initialValues(collection)}
        validationSchema={validationSchema()}
        enableReinitialize={true}
        onSubmit={handleSubmit}
    >
        {({
          }) => (
            <Form>
                <FormContainer>
                    <Text size={'xs'} weight={'semiBold'}>Nueva colección</Text>
                    <FormInput name={'name'} label={'Nombre'}/>
                    <FormInput name={'description'} label={'Descripción'}/>
                    <FormRadioGroup name={'generation'} label={'Generación'} options={generations} render={numberToRoman}/>
                    <SubmitButton />
                </FormContainer>
            </Form>
        )}
    </Formik>
}
