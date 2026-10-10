import {Card, LinkButton, Overline, StickyActionBar, Text} from '@consus/react-ui';
import {FormArrayCards, FormInput, FormRadioGroup, FormSelect, SubmitButton} from '@consus/react-forms';
import {Form, Formik} from 'formik';
import * as Yup from 'yup';
import {numberToRoman, StrUtils} from '@consus/js-utils';
import {Collection, Pokemon} from '../../collection.interface';
import {collectionVariant} from '../../collection.utils';
import {usePokedexes} from '../../../pokedexs/pokedex.hooks';
import {useAllPokemons} from '../../../pokes/pokemon.hooks';
import {CollectionPokemonsPicker} from '../CollectionPokemonsPicker/CollectionPokemonsPicker';
import styles from './CollectionForm.module.css';

interface CollectionFormProps {
    collection?: Collection;
    /** Cambia el texto del botón y a dónde vuelve "Cancelar". */
    editMode?: boolean;
    onSubmit: (values: any) => Promise<void>;
}

/* Un nombre vacío rompe el listado y la URL de la colección. El esquema estaba
   vacío (`Yup.object().shape({})`), así que se podía guardar sin nombre. */
const validationSchema = Yup.object().shape({
    name: Yup.string().trim().required('Poné un nombre para la colección'),
    pokemonIds: Yup.array().when(['type', 'selectionMode'], {
        is: (type: string, selectionMode: string) => type === 'normal' && selectionMode === 'custom',
        then: (schema) => schema.min(1, 'Elegí al menos un Pokémon'),
    }),
});

const selectionModeOf = (collection: Collection) => {
    if (collection.pokemonIds?.length) return 'custom';
    return collection.pokedexId ? 'pokedex' : 'generation';
};

const initialValues = (collection?: Collection) => {
    if (collection) {
        return {...collection, pokemonIds: collection.pokemonIds ?? [], selectionMode: selectionModeOf(collection)};
    }
    return {
        name: '',
        description: '',
        selectionMode: 'generation',
        generation: 9,
        pokedex: undefined,
        type: 'normal',
        pokemonIds: [],
        variants: [],
    };
};

const generations = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const selectionModes = ['generation', 'pokedex', 'custom'];
const selectionModeLabels: Record<string, string> = {
    generation: 'Generación',
    pokedex: 'Pokédex',
    custom: 'Elegirlos a mano',
};
const types = ['normal', 'dynamax', 'shadow'];

/**
 * El formulario de una colección.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Los campos están agrupados en secciones con título. Eran once controles
 *   apilados con `gap: 12px`, sin nada que dijera cuáles van juntos.
 * · El título dejó de estar acá. Era un `Text size="xs"` que decía "Nueva
 *   colección" — también al EDITAR una existente. Ahora el encabezado lo pone la
 *   página, que sí sabe en cuál de los dos modos está.
 * · Guardar vive en una `StickyActionBar`: en un formulario con variantes el
 *   botón se iba abajo de todo y había que scrollear para encontrarlo.
 * · El nombre pasó a ser obligatorio.
 */
export const CollectionForm = ({collection, editMode = false, onSubmit}: CollectionFormProps) => {
    const [pokedexes] = usePokedexes();
    const [pokemons] = useAllPokemons();

    /* Shadow trae sus dos variantes fijas; dynamax no tiene ninguna. Sólo una
       colección normal deja definirlas a mano. */
    const variantsToSubmit = (values: any) => {
        if (values.type === 'normal') return values.variants;
        if (values.type === 'shadow') {
            return [
                {type: 'shadow', name: 'Shadow', description: 'Shadow'},
                {type: 'purified', name: 'Purified', description: 'Purified'},
            ];
        }
        return [];
    };

    const handleSubmit = async (values: any, {setSubmitting}: any) => {
        setSubmitting(true);
        try {
            const valuesToSubmit = {
                ...values,
                variants: variantsToSubmit(values),
                generation: values.type === 'normal' && values.selectionMode === 'generation'
                    ? values.generation
                    : undefined,
                /* `null` y `[]` y no `undefined`: al editar hay que BORRAR lo que
                   tenía la colección si se cambió de modo. */
                pokedexId: values.type === 'normal' && values.selectionMode === 'pokedex'
                    ? values.pokedex?.id
                    : null,
                pokemonIds: values.type === 'normal' && values.selectionMode === 'custom'
                    ? values.pokemonIds
                    : [],
                pokedex: undefined,
            };
            /* Las personalizadas, igual que dynamax y shadow, se guardan con todas
               las generaciones: la lista elegida es la que recorta. */
            if(values.type !== 'normal' || values.selectionMode === 'custom') {
                valuesToSubmit.generation = 9;
            }
            /* `selectionMode` es sólo para decidir qué mostrar acá. */
            delete valuesToSubmit.selectionMode;
            await onSubmit(valuesToSubmit);
        } catch (e) {
            console.error(e);
        }
        setSubmitting(false);
    };

    return (
        <Formik initialValues={initialValues(collection)}
                validationSchema={validationSchema}
                enableReinitialize={true}
                onSubmit={handleSubmit}>
            {({values}) => (
                <Form className={styles.form}>
                    <div className={styles.body}>
                        <Card as={'section'} className={styles.section}>
                            <Overline tag={'h2'}>Datos</Overline>
                            <FormInput name={'name'} label={'Nombre'}/>
                            <FormInput name={'description'} label={'Descripción'}/>
                        </Card>

                        <Card as={'section'} className={styles.section}>
                            <Overline tag={'h2'}>Qué incluye</Overline>
                            <FormRadioGroup name={'type'}
                                            label={'Tipo'}
                                            options={types}
                                            render={(value: string) => StrUtils.firstCapitalize(value)}/>

                            {values.type === 'normal' && (
                                <>
                                    <FormRadioGroup name={'selectionMode'}
                                                    label={'Seleccionar Pokémon por'}
                                                    options={selectionModes}
                                                    render={(value: string) => selectionModeLabels[value]}/>

                                    {values.selectionMode === 'generation' && (
                                        <FormRadioGroup name={'generation'}
                                                        label={'Generación'}
                                                        options={generations}
                                                        render={numberToRoman}/>
                                    )}

                                    {values.selectionMode === 'pokedex' && (
                                        <FormSelect name={'pokedex'}
                                                    label={'Pokédex'}
                                                    options={pokedexes}
                                                    render={'name'}
                                                    placeholder={'Seleccioná una pokédex'}/>
                                    )}

                                    {values.selectionMode === 'custom' && (
                                        <CollectionPokemonsPicker name={'pokemonIds'} pokemons={pokemons as Pokemon[]}/>
                                    )}
                                </>
                            )}
                        </Card>

                        {values.type === 'normal' && (
                            <Card as={'section'} className={styles.section}>
                                <div className={styles.sectionHead}>
                                    <Overline tag={'h2'}>Variantes</Overline>
                                    <Text size={'xs'} color={'muted'}>
                                        Formas extra que querés marcar aparte: oscuro, afortunado, perfecto…
                                    </Text>
                                </div>
                                <FormArrayCards name={'variants'}
                                                title={''}
                                                newItemText={'Nueva variante'}
                                                newItemFn={collectionVariant}>
                                    {({index, name}: {index: number; name: string}) => (
                                        /* El ancho lo pone este div y no la tarjeta:
                                           `FormArrayCards` las mete en un flex que
                                           las ENCOGE antes de envolver, así que con
                                           tres variantes los campos quedaban de
                                           150px y el texto salía cortado. Dándole
                                           ancho intrínseco al contenido, el flex ya
                                           no puede bajar de ahí y las manda al
                                           renglón siguiente. */
                                        <div className={styles.variantFields}>
                                            <Text size={'sm'} weight={'semiBold'}>Variante {index + 1}</Text>
                                            <FormInput name={`${name}.type`} placeholder={'Tipo'}/>
                                            <FormInput name={`${name}.name`} placeholder={'Nombre'}/>
                                            <FormInput name={`${name}.description`} placeholder={'Descripción'}/>
                                        </div>
                                    )}
                                </FormArrayCards>
                            </Card>
                        )}
                    </div>

                    <StickyActionBar>
                        {/* La barra llega a los bordes de la página —es lo que hace
                            `StickyActionBar` con el gutter— pero sus acciones se
                            acotan al ancho del formulario: con el botón contra el
                            borde derecho de un monitor ancho quedaba a medio metro
                            del campo que se está completando. */}
                        <div className={styles.actions}>
                            <LinkButton to={editMode && collection ? `/colecciones/${collection._id}` : '/colecciones'}
                                        variant={'ghost'}
                                        intent={'neutral'}>
                                Cancelar
                            </LinkButton>
                            <SubmitButton intent={'brand'} withLoader={true}>
                                {editMode ? 'Guardar cambios' : 'Crear colección'}
                            </SubmitButton>
                        </div>
                    </StickyActionBar>
                </Form>
            )}
        </Formik>
    );
};
