import {Button, LoaderWrapper, mobileMediaQuery, Text, PlusButton, IconButton, Divider} from "@consus/react-ui-v2"
import {FieldArray, Form, Formik} from "formik"
import * as Yup from 'yup';
import PropTypes from 'prop-types';
import {
    FormArray,
    FormCheckbox,
    FormCheckOptionSelector,
    FormInput,
    FormRadioGroup,
    StandardValidations
} from "@consus/react-forms-v2";
import styled from '@emotion/styled';
import {Option, Pokemon, Provider} from "../pokemon.interface";
import {StrUtils} from '@consus/js-utils';
import {createOption, createProvider, statusToDisplay} from "../pokemon.utils";
import {faTrashAlt} from "@fortawesome/free-regular-svg-icons";
import {PokemonProvidersForm} from "./PokemonProvidersForm";

/** @jsxImportSource @emotion/react */

const FormContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  grid-gap: ${({theme}: any) => theme.spacing.md}px;
`

const StyledLoaderWrapper = styled(LoaderWrapper as any)`
  text-align: right;
`

const VariantsCheckboxes = styled.div`
  display: flex;
  grid-gap: ${({theme}: any) => theme.spacing.sm}px;
`

interface PokemonFormProps {
    pokemon: Pokemon;
    providers: Provider[];
    onSubmit: (values: any) => Promise<void>;
}

const validationSchema = () => Yup.object().shape({});
const initialValues = (pokemon: Pokemon) => ({
    ...pokemon,
});

export const PokemonForm = ({
                                pokemon,
                                providers,
                                onSubmit,
                            }: PokemonFormProps) => {
    const handleSubmit = async (values: any, {setSubmitting}: any) => {
        const pokemon = {
            ...values,
            position: undefined,
            groupId: undefined,
        };
        setSubmitting(true);
        try {
            await onSubmit(pokemon);
        } catch (e) {
            setSubmitting(false);
            console.error(e);
        }
        setSubmitting(false);
    }

    return <Formik
        initialValues={initialValues(pokemon)}
        validationSchema={validationSchema()}
        enableReinitialize={true}
        onSubmit={handleSubmit}
    >
        {({
              handleSubmit,
              isSubmitting,
          }) => (
            <Form>
                <FormContainer>
                    <FormContainer>
                        <FormRadioGroup
                            label={'Estado'}
                            name={'status'}
                            options={['pending', 'shipped', 'owned']}
                            render={statusToDisplay}
                        />
                        <VariantsCheckboxes>
                            <FormCheckbox name={'isOriginal'} label={'Es original'}/>
                            <FormCheckbox name={'isVintage'} label={'Es vintage'}/>
                            <FormCheckbox name={'isBootLeg'} label={'Es bootleg'}/>
                        </VariantsCheckboxes>
                        <PokemonProvidersForm providers={providers}/>
                    </FormContainer>
                    <StyledLoaderWrapper loading={isSubmitting}>
                        <Button type={'submit'} onClick={handleSubmit}>Guardar</Button>
                    </StyledLoaderWrapper>
                </FormContainer>
            </Form>
        )}
    </Formik>
}

// <FormArray name={'provider'} onNewElement={() => ({
//     time: null,
//     meal: null,
// })}>
//     {
//         ({index, name, AddButton, RemoveButton}) => (
//             <div className={'drink-row'} key={index}>
//                 <FormInput name={`${name}.time`}/>
//                 <FormInput name={`${name}.meal`}/>
//                 <ButtonsPanel>
//                     <AddButton className={''}/>
//                     <RemoveButton className={''}/>
//                 </ButtonsPanel>
//             </div>
//         )
//     }
// </FormArray>
