import {
    Button,
    Card,
    FlexContainer,
    InteractiveRemoveButton,
    LoaderWrapper,
    NewEntityCard,
    Text
} from "@consus/react-ui"
import { FormArrayCards, FormContainer, FormInput, FormRadioGroup, FormSelect, SubmitButton } from "@consus/react-forms"
import { FieldArray, Form, Formik, getIn } from "formik"
import * as Yup from 'yup';
import { Collection } from "../../collection.interface";
import styled from "styled-components";
import { numberToRoman, StrUtils } from "@consus/js-utils";
import { collectionVariant } from "../../collection.utils";
import { usePokedexes } from "../../../pokedexs/pokedex.hooks";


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
const initialValues = (collection?: Collection) => {
    if (collection) {
        return {
            ...collection,
            selectionMode: collection.pokedexId ? 'pokedex' : 'generation',
        };
    }
    return {
        name: '',
        description: '',
        selectionMode: 'generation',
        generation: 9,
        pokedex: undefined,
        type: 'normal',
        variants: [],
    };
};

const generations = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const selectionModes = ['generation', 'pokedex'];

const types = ['normal', 'dynamax', 'shadow'];

export const CollectionForm = ({
    collection,
    onSubmit,
}: CollectionFormProps) => {
    const [pokedexes, isLoadingPokedexes] = usePokedexes();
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
                generation: values.type === 'normal' && values.selectionMode === 'generation' ? values.generation : undefined,
                pokedexId: values.type === 'normal' && values.selectionMode === 'pokedex' ? values.pokedex?.id : undefined,
                pokedex: undefined,
            }
            // Remove selectionMode from the submitted values as it's only for UI control
            delete valuesToSubmit.selectionMode;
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
                                <FormRadioGroup 
                                    name={'selectionMode'} 
                                    label={'Seleccionar Pokémon por'} 
                                    options={selectionModes} 
                                    render={(value) => value === 'generation' ? 'Generación' : 'Pokédex'} 
                                />
                                {values.selectionMode === 'generation' && (
                                    <FormRadioGroup name={'generation'} label={'Generación'} options={generations} render={numberToRoman} />
                                )}
                                {values.selectionMode === 'pokedex' && (
                                    <FormSelect 
                                        name={'pokedex'} 
                                        label={'Pokédex'} 
                                        options={pokedexes}
                                        render='name'
                                        isLoading={isLoadingPokedexes}
                                        placeholder="Selecciona un Pokédex"
                                    />
                                )}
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
