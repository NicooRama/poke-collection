import {Button, Divider, IconButton, LoaderWrapper, PlusButton, Text, FlexContainer} from "@consus/react-ui";
import {FieldArray, Form, Formik} from "formik";
import * as Yup from "yup";
import styled from "styled-components";
import {faTrashAlt} from "@fortawesome/free-regular-svg-icons";
import {FormInput, FormInputImage, FormSelect} from "@consus/react-forms";
import {StrUtils} from "@consus/js-utils";
import {TOMY_FORM_TYPES, TOMY_REGIONS, TomyVariant} from "../tomyVariant.interface";
import {PokemonsTypehead} from "../../core/components/PokemonsTypehead/PokemonsTypehead";
import {useAllPokemons} from "../../pokes/pokemon.hooks";
import {Pokemon} from "../../collections/collection.interface";

const Container = styled.div`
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

const Row = styled.div`
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: ${({theme}: any) => theme.spacing.sm}px;
`

const ImageRow = styled.div`
    display: flex;
    align-items: flex-end;
    gap: ${({theme}: any) => theme.spacing.xs}px;
`

const ImageInput = styled.div`
    flex-grow: 1;
`

const ImagePreview = styled.img`
    width: 64px;
    height: 64px;
    object-fit: contain;
    border-radius: 6px;
    border: 1px solid ${({theme}: any) => theme.colors.border};
    background-color: ${({theme}: any) => theme.colors.gray.white};
    flex-shrink: 0;
`

const EmptyPreview = styled.div`
    width: 64px;
    height: 64px;
    border-radius: 6px;
    border: 1px dashed ${({theme}: any) => theme.colors.border};
    flex-shrink: 0;
`

// Images persist as URL strings but are edited as {url, file} so FormInputImage
// can capture file uploads; the server normalizes them back to URLs on save.
type FormImage = { url: string; file: string | null };

interface FormValues extends Omit<TomyVariant, 'images'> {
    images: FormImage[];
}

const createImage = (): FormImage => ({url: '', file: null});

const toFormValues = (variant: TomyVariant): any => ({
    ...variant,
    // Bind empty fields to '' (not null) so the inputs/select stay controlled.
    region: variant.region ?? '',
    pokemonNumber: variant.pokemonNumber ?? '',
    pokemonName: variant.pokemonName ?? '',
    formType: variant.formType ?? '',
    code: variant.code ?? '',
    sourceImageUrl: variant.sourceImageUrl ?? '',
    images: (variant.images && variant.images.length > 0)
        ? variant.images.map((image) => typeof image === 'string' ? {url: image, file: null} : image)
        : [createImage()],
});

const validationSchema = () => Yup.object().shape({
    variantName: Yup.string().required('El nombre de la variante es obligatorio'),
});

interface Props {
    variant: TomyVariant;
    onSubmit: (values: TomyVariant, keepPokemon?: boolean) => Promise<any>;
    submitting?: boolean;
    isEdit?: boolean;
    onPokemonChange?: (pokemonNumber: number | null) => void;
}

export const TomyVariantForm = ({variant, onSubmit, submitting, isEdit, onPokemonChange}: Props) => {
    const [pokemons] = useAllPokemons();

    const toSubmitValues = (values: FormValues): TomyVariant => ({
        ...values,
        region: (values.region as any) || null,
        pokemonNumber: values.pokemonNumber || null,
        pokemonName: values.pokemonName || null,
        formType: (values.formType as any) || null,
        code: values.code || null,
        images: values.images as any,
    });

    const handleSubmit = async (values: FormValues) => {
        await onSubmit(toSubmitValues(values));
    };

    const saveAndContinue = async (validateForm: () => Promise<any>, submit: () => void, resetForm: (values: any) => void, values: FormValues) => {
        const errors = await validateForm();
        if (Object.keys(errors).length > 0) {
            submit();
            return;
        }
        console.log(values);
        await onSubmit(toSubmitValues(values), true);
        resetForm({
            values: {
                region: values.region,
                pokemonNumber: values.pokemonNumber,
                pokemonName: values.pokemonName,
                formType: '' as any,
                variantName: '',
                code: '',
                sourceImageUrl: '',
                images: [createImage()],
            },
        });
    }

    return (
        <Formik
            initialValues={toFormValues(variant)}
            validationSchema={validationSchema()}
            enableReinitialize={false}
            onSubmit={handleSubmit}
        >
            {({values, isSubmitting, setFieldValue, handleSubmit: submit, resetForm, validateForm}) => (
                <Form>
                    <Container>
                        <Section>
                            <SectionLabel size={'xxs'} color={'fade'}>Pokémon asociado</SectionLabel>
                            <PokemonsTypehead
                                pokemons={pokemons}
                                label={'Buscar Pokémon (opcional)'}
                                onSelectPokemon={(pokemon: Pokemon) => {
                                    setFieldValue('pokemonNumber', pokemon.number);
                                    setFieldValue('pokemonName', StrUtils.firstCapitalize(pokemon.name));
                                    onPokemonChange?.(pokemon.number);
                                }}
                            />
                            <Row>
                                <FormInput name={'pokemonNumber'} label={'Número de pokédex'} type={'number'}/>
                                <FormInput name={'pokemonName'} label={'Nombre del Pokémon'}/>
                            </Row>
                        </Section>

                        <Row>
                            <FormSelect
                                name={'region'}
                                label={'Región (opcional)'}
                                options={['', ...TOMY_REGIONS]}
                                render={(value: string) => value ? StrUtils.firstCapitalize(value) : 'Sin región'}
                                placeholder={'Sin región'}
                            />
                            <FormSelect
                                name={'formType'}
                                label={'Forma especial'}
                                options={['', ...TOMY_FORM_TYPES]}
                                render={(value: string) => value ? StrUtils.firstCapitalize(value) : 'Ninguna'}
                                placeholder={'Ninguna'}
                            />
                        </Row>

                        <FormInput name={'variantName'} label={'Nombre de la variante'}/>
                        <FormInput name={'code'} label={'Código (opcional)'}/>

                        <Section>
                            <SectionLabel size={'xxs'} color={'fade'}>Imágenes</SectionLabel>
                            <FieldArray name={'images'}>
                                {({push, remove}) => (
                                    <>
                                        {values.images.map((image: FormImage, index: number) => {
                                            const preview = image.file || image.url;
                                            return (
                                            <ImageRow key={index}>
                                                {preview
                                                    ? <ImagePreview src={preview} alt={`Imagen ${index + 1}`}/>
                                                    : <EmptyPreview/>}
                                                <ImageInput>
                                                    <FormInputImage
                                                        input={{name: `images.${index}.url`, label: `Imagen ${index + 1}`}}
                                                        file={{name: `images.${index}.file`, label: 'Subir archivo'}}
                                                    />
                                                </ImageInput>
                                                <IconButton
                                                    icon={faTrashAlt}
                                                    color={'error.normal'}
                                                    circle
                                                    mini
                                                    variant={'secondary'}
                                                    type={'button'}
                                                    onClick={() => remove(index)}
                                                />
                                            </ImageRow>
                                            );
                                        })}
                                        <PlusButton variant={'tertiary'} type={'button'} onClick={() => push(createImage())}>
                                            Agregar imagen
                                        </PlusButton>
                                    </>
                                )}
                            </FieldArray>
                        </Section>

                        <FormInput name={'sourceImageUrl'} label={'URL de imagen original (opcional)'}/>

                        <Divider/>
                        <FlexContainer gap={'sm'} justify={'flex-end'}>
                            <LoaderWrapper loading={isSubmitting || !!submitting}>
                                <FlexContainer gap={'sm'} justify={'flex-end'}>
                                    <Button type={'submit'} onClick={submit}>Guardar</Button>
                                    {!isEdit && (
                                        <Button
                                            type={'button'}
                                            variant={'secondary'}
                                            onClick={() => saveAndContinue(validateForm, submit, resetForm, values)}
                                        >
                                            Guardar y continuar mismo Pokémon
                                        </Button>
                                    )}
                                </FlexContainer>
                            </LoaderWrapper>
                        </FlexContainer>
                    </Container>
                </Form>
            )}
        </Formik>
    );
};
