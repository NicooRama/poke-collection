import {
    Button,
    Card,
    FlexContainer,
    InteractiveRemoveButton,
    LoaderWrapper,
    NewEntityCard,
    Text
} from "@consus/react-ui"
import { FormArrayCards, FormContainer, FormInput, FormRadioGroup, SubmitButton } from "@consus/react-forms"
import { FieldArray, Form, Formik, getIn } from "formik"
import * as Yup from 'yup';
import { Collection } from "../../collection.interface";
import styled from "styled-components";
import { numberToRoman, StrUtils } from "@consus/js-utils";
import { collectionVariant } from "../../collection.utils";


const Container = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  grid-gap: ${({ theme }: any) => theme.spacing.md}px;
`

const VariantCard = styled(Card)`
    position: relative;
`

const StyledNewEntityCard = styled(NewEntityCard)`
    height: auto;
    display: flex;
    place-items: center;
    place-content: center;
    padding: ${({ theme }: any) => theme.spacing.sm}px ${({ theme }: any) => theme.spacing.xlg}px;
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
    type: 'normal',
    variants: [],
});

const generations = [1, 2, 3, 4, 5, 6, 7, 8, 9];

const types = ['normal', 'dynamax', 'shadow'];

export const CollectionForm = ({
    collection,
    onSubmit,
}: CollectionFormProps) => {
    const variantsToSubmit = (values: any) => {
        if (values.type === 'normal') {
            return values.variants;
        }
        if (values.type === 'shadow') {
            return [
                {
                    type: 'shadow',
                    name: 'Shadow',
                    description: 'Shadow',
                },
                {
                    type: 'purified',
                    name: 'Purified',
                    description: 'Purified',
                }
            ]
        }
        return [];
    }

    const handleSubmit = async (values: any, { setSubmitting }: any) => {
        setSubmitting(true);
        try {
            const valuesToSubmit = {
                ...values,
                type: values.type === 'normal' ? 'normal' : values.type,
                variants: variantsToSubmit(values),
                generation: values.type === 'normal' ? values.generation : 9,
            }
            await onSubmit(valuesToSubmit);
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
            values,
        }) => (
            <Form>
                <FormContainer>
                    <Text size={'xs'} weight={'semiBold'}>Nueva colección</Text>
                    <FormInput name={'name'} label={'Nombre'} />
                    <FormInput name={'description'} label={'Descripción'} />
                    <FormRadioGroup name={'type'} label={'Tipo'} options={types} render={(value) => StrUtils.firstCapitalize(value)} />
                    {
                        values.type === 'normal' && (
                            <>
                                <FormRadioGroup name={'generation'} label={'Generación'} options={generations} render={numberToRoman} />
                                <FormArrayCards name={'variants'} title={'Variantes'} newItemText={"Nueva variante"} newItemFn={collectionVariant}>
                                    {
                                        ({ index, name }) => (
                                            <>
                                                <Text size={'sm'}>Variante {index + 1}</Text>
                                                <FormInput name={`${name}.type`} placeholder={'Tipo'} />
                                                <FormInput name={`${name}.name`} placeholder={'Nombre'} />
                                                <FormInput name={`${name}.description`} placeholder={'Descripcion'} />
                                            </>
                                        )
                                    }
                                </FormArrayCards>
                            </>
                        )
                    }
                    <SubmitButton />
                </FormContainer>
            </Form>
        )}
    </Formik>
}
