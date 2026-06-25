import {Button, Divider, IconButton, LoaderWrapper, PlusButton, Text} from "@consus/react-ui";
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
    sourceImageUrl: variant.sourceImageUrl ?? '',
    images: (variant.images || []).map((image) =>
        typeof image === 'string' ? {url: image, file: null} : image,
    ),
});

const validationSchema = () => Yup.object().shape({
    variantName: Yup.string().required('El nombre de la variante es obligatorio'),
});

interface Props {
    variant: TomyVariant;
    onSubmit: (values: TomyVariant) => Promise<any>;
    submitting?: boolean;
}

export const TomyVariantForm = ({variant, onSubmit, submitting}: Props) => {
    const [pokemons] = useAllPokemons();

    const handleSubmit = async (values: FormValues) => {
        await onSubmit({
            ...values,
            region: (values.region as any) || null,
            pokemonNumber: values.pokemonNumber || null,
            pokemonName: values.pokemonName || null,
            formType: (values.formType as any) || null,
            images: values.images as any,
        });
    };

    return (
        <Formik
            initialValues={toFormValues(variant)}
            validationSchema={validationSchema()}
            enableReinitialize={true}
            onSubmit={handleSubmit}
        >
            {({values, isSubmitting, setFieldValue, handleSubmit: submit}) => (
                <Form>
                    <Container>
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

                        <Section>
                            <SectionLabel size={'xxs'} color={'fade'}>Pokémon asociado</SectionLabel>
                            <PokemonsTypehead
                                pokemons={pokemons}
                                label={'Buscar Pokémon (opcional)'}
                                onSelectPokemon={(pokemon: Pokemon) => {
                                    setFieldValue('pokemonNumber', pokemon.number);
                                    setFieldValue('pokemonName', StrUtils.firstCapitalize(pokemon.name));
                                }}
                            />
                            <Row>
                                <FormInput name={'pokemonNumber'} label={'Número de pokédex'} type={'number'}/>
                                <FormInput name={'pokemonName'} label={'Nombre del Pokémon'}/>
                            </Row>
                        </Section>

                        <FormInput name={'variantName'} label={'Nombre de la variante'}/>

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
                        <LoaderWrapper loading={isSubmitting || !!submitting}>
                            <Button type={'submit'} onClick={submit}>Guardar</Button>
                        </LoaderWrapper>
                    </Container>
                </Form>
            )}
        </Formik>
    );
};
