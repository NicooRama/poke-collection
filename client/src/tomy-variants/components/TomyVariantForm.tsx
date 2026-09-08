import {Button, Card, IconButton, LinkButton, Overline, StickyActionBar, Text} from '@consus/react-ui';
import {FieldArray, Form, Formik} from 'formik';
import * as Yup from 'yup';
import {faPlus} from '@fortawesome/free-solid-svg-icons';
import {faTrashAlt} from '@fortawesome/free-regular-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {FormInput, FormInputImage, FormSelect} from '@consus/react-forms';
import {StrUtils} from '@consus/js-utils';
import {TOMY_FORM_TYPES, TOMY_REGIONS, TomyVariant} from '../tomyVariant.interface';
import {PokemonsTypehead} from '../../core/components/PokemonsTypehead/PokemonsTypehead';
import {useAllPokemons} from '../../pokes/pokemon.hooks';
import {Pokemon} from '../../collections/collection.interface';
import {TomyTinyVariantCard} from './TomyTinyVariantCard';
import styles from './TomyVariantForm.module.css';

/*
 * Las imágenes se guardan como URLs, pero se editan como `{url, file}` para que
 * `FormInputImage` pueda capturar el archivo subido; el server las normaliza de
 * vuelta a URL al guardar.
 */
type FormImage = {url: string; file: string | null};

interface FormValues extends Omit<TomyVariant, 'images'> {
    images: FormImage[];
}

const createImage = (): FormImage => ({url: '', file: null});

const toFormValues = (variant: TomyVariant): any => ({
    ...variant,
    // Los vacíos van como '' y no `null` para que los controles sigan controlados.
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

const validationSchema = Yup.object().shape({
    variantName: Yup.string().trim().required('El nombre de la variante es obligatorio'),
});

interface Props {
    variant: TomyVariant;
    onSubmit: (values: TomyVariant, keepPokemon?: boolean) => Promise<any>;
    submitting?: boolean;
    isEdit?: boolean;
    onPokemonChange?: (pokemonNumber: number | null) => void;
    /** Las que ya existen para el pokémon elegido, para no repetirlas. */
    existingVariants?: TomyVariant[];
}

/**
 * El formulario de una variante Tomy.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Los campos están agrupados en tarjetas con título. Eran nueve controles
 *   apilados con dos rótulos sueltos en el medio.
 * · Guardar vive en una `StickyActionBar`: con varias imágenes cargadas el botón
 *   se iba abajo de todo.
 * · "Guardar y continuar mismo Pokémon" dejó de decir eso. Es la acción con la
 *   que se carga un pokémon entero de una sentada, y el nombre entraba justo en
 *   un botón de escritorio y en ninguno de teléfono.
 */
export const TomyVariantForm = ({variant, onSubmit, submitting, isEdit, onPokemonChange, existingVariants = []}: Props) => {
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

    /**
     * Guarda y deja el formulario listo para la siguiente variante DEL MISMO
     * pokémon: conserva pokémon y región, limpia lo propio de la variante.
     */
    const saveAndContinue = async (
        validateForm: () => Promise<any>,
        submit: () => void,
        resetForm: (state: any) => void,
        values: FormValues,
    ) => {
        const errors = await validateForm();
        if (Object.keys(errors).length > 0) {
            // Deja que el submit normal marque los campos en rojo.
            submit();
            return;
        }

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
    };

    return (
        <Formik initialValues={toFormValues(variant)}
                validationSchema={validationSchema}
                enableReinitialize={false}
                onSubmit={(values: FormValues) => onSubmit(toSubmitValues(values))}>
            {({values, isSubmitting, setFieldValue, handleSubmit: submit, resetForm, validateForm}) => (
                <Form className={styles.form}>
                    <div className={styles.sections}>
                        <Card as={'section'} className={styles.section}>
                            <Overline tag={'h2'}>Pokémon asociado</Overline>
                            <PokemonsTypehead pokemons={pokemons}
                                              label={'Buscar Pokémon (opcional)'}
                                              onSelectPokemon={(pokemon: Pokemon) => {
                                                  setFieldValue('pokemonNumber', pokemon.number);
                                                  setFieldValue('pokemonName', StrUtils.firstCapitalize(pokemon.name));
                                                  onPokemonChange?.(pokemon.number);
                                              }}/>
                            <div className={styles.row}>
                                <FormInput name={'pokemonNumber'} label={'Número de pokédex'} type={'number'}/>
                                <FormInput name={'pokemonName'} label={'Nombre del Pokémon'}/>
                            </div>

                            {/* Las que ya existen van ACÁ y no en una columna al
                                costado: aparecen en el momento en que sirven —
                                justo después de elegir el pokémon— y la pantalla
                                queda en una sola columna en cualquier ancho. */}
                            {existingVariants.length > 0 && (
                                <div className={styles.existing}>
                                    <Text size={'xs'} color={'muted'}>
                                        Ya cargadas para este Pokémon ({existingVariants.length})
                                    </Text>
                                    <div className={styles.existingList}>
                                        {existingVariants.map((existing) => (
                                            <TomyTinyVariantCard key={existing._id} variant={existing}/>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </Card>

                        <Card as={'section'} className={styles.section}>
                            <Overline tag={'h2'}>La variante</Overline>
                            <FormInput name={'variantName'} label={'Nombre de la variante'}/>
                            <div className={styles.row}>
                                <FormInput name={'code'} label={'Código (opcional)'}/>
                                <FormSelect name={'formType'}
                                            label={'Forma especial'}
                                            options={['', ...TOMY_FORM_TYPES]}
                                            render={(value: string) => value ? StrUtils.firstCapitalize(value) : 'Ninguna'}
                                            placeholder={'Ninguna'}/>
                            </div>
                            <FormSelect name={'region'}
                                        label={'Región (opcional)'}
                                        options={['', ...TOMY_REGIONS]}
                                        render={(value: string) => value ? StrUtils.firstCapitalize(value) : 'Sin región'}
                                        placeholder={'Sin región'}/>
                        </Card>

                        <Card as={'section'} className={styles.section}>
                            <Overline tag={'h2'}>Imágenes</Overline>
                            <FieldArray name={'images'}>
                                {({push, remove}) => (
                                    <>
                                        {values.images.map((image: FormImage, index: number) => {
                                            const preview = image.file || image.url;
                                            return (
                                                <div className={styles.imageRow} key={index}>
                                                    {preview
                                                        ? <img className={styles.imagePreview} src={preview} alt={''}/>
                                                        : <div className={styles.emptyPreview} aria-hidden={true}/>}
                                                    <div className={styles.imageInput}>
                                                        <FormInputImage input={{name: `images.${index}.url`, label: `Imagen ${index + 1}`}}
                                                                        file={{name: `images.${index}.file`, label: 'Subir archivo'}}/>
                                                    </div>
                                                    <IconButton icon={faTrashAlt}
                                                                intent={'danger'}
                                                                variant={'outline'}
                                                                circle={true}
                                                                mini={true}
                                                                type={'button'}
                                                                aria-label={`Quitar imagen ${index + 1}`}
                                                                onClick={() => remove(index)}/>
                                                </div>
                                            );
                                        })}
                                        <Button type={'button'}
                                                variant={'ghost'}
                                                intent={'brand'}
                                                iconStart={<FontAwesomeIcon icon={faPlus}/>}
                                                onClick={() => push(createImage())}>
                                            Agregar imagen
                                        </Button>
                                    </>
                                )}
                            </FieldArray>
                            <FormInput name={'sourceImageUrl'} label={'URL de imagen original (opcional)'}/>
                        </Card>
                    </div>

                    <StickyActionBar>
                        <LinkButton to={'/tomy-variants'} variant={'ghost'} intent={'neutral'}>Cancelar</LinkButton>
                        <div className={styles.actions}>
                            {!isEdit && (
                                <Button type={'button'}
                                        variant={'outline'}
                                        onClick={() => saveAndContinue(validateForm, submit, resetForm, values)}>
                                    Guardar y seguir
                                </Button>
                            )}
                            <Button type={'submit'}
                                    variant={'solid'}
                                    intent={'brand'}
                                    loading={isSubmitting || !!submitting}>
                                {isEdit ? 'Guardar cambios' : 'Guardar'}
                            </Button>
                        </div>
                    </StickyActionBar>
                </Form>
            )}
        </Formik>
    );
};
