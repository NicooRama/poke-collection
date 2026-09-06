import {Button, Divider, IconButton, LoaderWrapper, PlusButton, Text} from "@consus/react-ui";
import {FlexContainer} from "../../lib/@consus/react-ui/legacy";
import {FieldArray, Form, Formik} from "formik";
import * as Yup from "yup";
import {faTrashAlt} from "@fortawesome/free-regular-svg-icons";
import {FormInput, FormInputImage, FormSelect} from "@consus/react-forms";
import {StrUtils} from "@consus/js-utils";
import {TOMY_FORM_TYPES, TOMY_REGIONS, TomyVariant} from "../tomyVariant.interface";
import {PokemonsTypehead} from "../../core/components/PokemonsTypehead/PokemonsTypehead";
import {useAllPokemons} from "../../pokes/pokemon.hooks";
import {Pokemon} from "../../collections/collection.interface";

import styles from './TomyVariantForm.module.css';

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
                    <div className={styles.container}>
                        <div className={styles.section}>
                            <Text className={styles.sectionLabel} size={'xxs'} color={'fade'}>Pokémon asociado</Text>
                            <PokemonsTypehead
                                pokemons={pokemons}
                                label={'Buscar Pokémon (opcional)'}
                                onSelectPokemon={(pokemon: Pokemon) => {
                                    setFieldValue('pokemonNumber', pokemon.number);
                                    setFieldValue('pokemonName', StrUtils.firstCapitalize(pokemon.name));
                                    onPokemonChange?.(pokemon.number);
                                }}
                            />
                            <div className={styles.row}>
                                <FormInput name={'pokemonNumber'} label={'Número de pokédex'} type={'number'}/>
                                <FormInput name={'pokemonName'} label={'Nombre del Pokémon'}/>
                            </div>
                        </div>

                        <div className={styles.row}>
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
                        </div>

                        <FormInput name={'variantName'} label={'Nombre de la variante'}/>
                        <FormInput name={'code'} label={'Código (opcional)'}/>

                        <div className={styles.section}>
                            <Text className={styles.sectionLabel} size={'xxs'} color={'fade'}>Imágenes</Text>
                            <FieldArray name={'images'}>
                                {({push, remove}) => (
                                    <>
                                        {values.images.map((image: FormImage, index: number) => {
                                            const preview = image.file || image.url;
                                            return (
                                            <div className={styles.imageRow} key={index}>
                                                {preview
                                                    ? <img className={styles.imagePreview} src={preview} alt={`Imagen ${index + 1}`}/>
                                                    : <div className={styles.emptyPreview}/>}
                                                <div className={styles.imageInput}>
                                                    <FormInputImage
                                                        input={{name: `images.${index}.url`, label: `Imagen ${index + 1}`}}
                                                        file={{name: `images.${index}.file`, label: 'Subir archivo'}}
                                                    />
                                                </div>
                                                <IconButton
                                                    icon={faTrashAlt}
                                                    intent={'danger'}
                                                    circle
                                                    mini
                                                    variant={'outline'}
                                                    type={'button'}
                                                    onClick={() => remove(index)}
                                                />
                                            </div>
                                            );
                                        })}
                                        <PlusButton variant={'ghost'} type={'button'} onClick={() => push(createImage())}>
                                            Agregar imagen
                                        </PlusButton>
                                    </>
                                )}
                            </FieldArray>
                        </div>

                        <FormInput name={'sourceImageUrl'} label={'URL de imagen original (opcional)'}/>

                        <Divider/>
                        <FlexContainer gap={'md'} justify={'flex-end'}>
                            <LoaderWrapper loading={isSubmitting || !!submitting}>
                                <FlexContainer gap={'md'} justify={'flex-end'}>
                                    <Button type={'submit'}>Guardar</Button>
                                    {!isEdit && (
                                        <Button
                                            type={'button'}
                                            variant={'outline'}
                                            onClick={() => saveAndContinue(validateForm, submit, resetForm, values)}
                                        >
                                            Guardar y continuar mismo Pokémon
                                        </Button>
                                    )}
                                </FlexContainer>
                            </LoaderWrapper>
                        </FlexContainer>
                    </div>
                </Form>
            )}
        </Formik>
    );
};
