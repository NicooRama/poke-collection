import {Button, LoaderWrapper, mobileMediaQuery} from "@consus/react-ui-v2"
import {Form, Formik} from "formik"
import * as Yup from 'yup';
import {FormCheckbox, FormRadioGroup} from "@consus/react-forms-v2";
import styled from '@emotion/styled';
import {statusToDisplay} from "../pokemon.utils";
import {PokemonProvidersForm} from "./PokemonProvidersForm";
import {Pokemon} from "../../groups/group.interface";
import {Provider} from "../../providers/provider.interface";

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
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr;
  grid-gap: ${({theme}: any) => theme.spacing.sm}px;
  
  ${mobileMediaQuery} {
    grid-template-columns: 1fr 1fr;
  }
`

const StyledFormCheckbox = styled(FormCheckbox)`
    flex-grow: 1;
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
                            <StyledFormCheckbox name={'isOriginal'} label={'Es original'}/>
                            <StyledFormCheckbox name={'isVintage'} label={'Es vintage'}/>
                            <StyledFormCheckbox name={'withBox'} label={'Con caja'}/>
                            <StyledFormCheckbox name={'isBootLeg'} label={'Es bootleg'}/>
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
