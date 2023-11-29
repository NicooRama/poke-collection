import {Button, LoaderWrapper, mobileMediaQuery, Text} from "@consus/react-ui"
import {FormArray, FormArrayRow, FormContainer, FormInput, FormRadioGroup, SubmitButton} from "@consus/react-forms"
import {Form, Formik} from "formik"
import * as Yup from 'yup';
import {Collection, Pokemon, PokemonFromCollection, PokemonVariant} from "../../collection.interface";
import styled from "styled-components";
import {numberToRoman} from "../../collection.utils";
import {statusToDisplay} from "../../../home/pokemon.utils";

const validationSchema = () => Yup.object().shape({});

const StyledFormRadioGroup = styled(FormRadioGroup)`
    ${mobileMediaQuery} {
        display: none;
    }
`

export interface PokemonFromCollectionFormProps {
    pokemon: PokemonFromCollection,
    onSubmit: (values: any) => Promise<void>;
    "data-testid"?: string;
}

export const PokemonFromCollectionForm = ({
                                              pokemon,
                                              onSubmit,
                                          }: PokemonFromCollectionFormProps) => {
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

    console.log(pokemon)

    return <Formik
        initialValues={pokemon}
        validationSchema={validationSchema()}
        enableReinitialize={true}
        onSubmit={handleSubmit}
    >
        {({}) => (
            <Form>
                <FormContainer>
                    <FormRadioGroup
                        label={'Estado'}
                        name={'status'}
                        options={['pending', 'shipped', 'owned']}
                        render={statusToDisplay}
                    />
                    <FormInput label={'Cantidad'} name={'quantity'} type={'number'}/>
                    <StyledFormRadioGroup name={'quantity'} options={[1,2,3,4,5,6,7,8,9]}/>
                    <div>
                        <label>Observaciones</label>
                        <FormArray label={'Observaciones'} name={'observations'} onNewElement={() => ''}>
                            {FormArrayRow}
                        </FormArray>
                    </div>
                    <SubmitButton/>
                </FormContainer>
            </Form>
        )}
    </Formik>
}
