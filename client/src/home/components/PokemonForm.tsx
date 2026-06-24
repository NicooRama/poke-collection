import {Button, Divider, LoaderWrapper, mobileMediaQuery, Text} from "@consus/react-ui"
import {Form, Formik} from "formik"
import * as Yup from 'yup';
import {FormCheckbox, FormRadioGroup} from "@consus/react-forms";
import styled from 'styled-components';
import {statusToDisplay, variantImagesToForm} from "../pokemon.utils";
import {PokemonProvidersForm} from "./PokemonProvidersForm";
import {PokemonVariantsForm} from "./PokemonVariantsForm";
import {PokemonFigure} from "../../groups/group.interface";
import {Provider} from "../../providers/provider.interface";

const FormContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({theme}: any) => theme.spacing.md}px;
`

const Section = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({theme}: any) => theme.spacing.xs}px;
`

const SectionLabel = styled(Text)`
  text-transform: uppercase;
  letter-spacing: 0.04em;
`

const VariantsCheckboxes = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-gap: ${({theme}: any) => theme.spacing.sm}px;

  ${mobileMediaQuery} {
    grid-template-columns: 1fr 1fr;
  }
`

const StyledFormCheckbox = styled(FormCheckbox)`
  flex-grow: 1;
`

const SaveBar = styled.div`
  display: flex;
  justify-content: flex-end;
  position: sticky;
  bottom: 0;
  padding-top: ${({theme}: any) => theme.spacing.xs}px;
  background-color: ${({theme}: any) => theme.colors.body};
`

interface PokemonFormProps {
    pokemon: PokemonFigure;
    providers: Provider[];
    onSubmit: (values: any) => Promise<void>;
}

const validationSchema = () => Yup.object().shape({});
const initialValues = (pokemon: PokemonFigure) => ({
    ...variantImagesToForm(pokemon),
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
                    <Section>
                        <SectionLabel size={'xxs'} color={'fade'}>Estado</SectionLabel>
                        <FormRadioGroup
                            name={'status'}
                            options={['pending', 'shipped', 'owned']}
                            render={statusToDisplay}
                        />
                    </Section>
                    <Section>
                        <SectionLabel size={'xxs'} color={'fade'}>Tipos</SectionLabel>
                        <VariantsCheckboxes>
                            <StyledFormCheckbox name={'isOriginal'} label={'Es original'}/>
                            <StyledFormCheckbox name={'isVintage'} label={'Es vintage'}/>
                            <StyledFormCheckbox name={'withBox'} label={'Con caja'}/>
                            <StyledFormCheckbox name={'isBootLeg'} label={'Es bootleg'}/>
                        </VariantsCheckboxes>
                    </Section>
                    <Divider/>
                    <PokemonVariantsForm/>
                    <Divider/>
                    <PokemonProvidersForm providers={providers}/>
                    <SaveBar>
                        <LoaderWrapper loading={isSubmitting}>
                            <Button type={'submit'} onClick={handleSubmit}>Guardar</Button>
                        </LoaderWrapper>
                    </SaveBar>
                </FormContainer>
            </Form>
        )}
    </Formik>
}
