import {useParams} from 'react-router-dom';
import {Form, Formik} from 'formik';
import * as Yup from 'yup';
import {
    Badge,
    Card,
    LinkButton,
    Overline,
    PageContainer,
    PageHeaderBar,
    PageHeaderRow,
    PageHeaderTitle,
    SkeletonInputWithLabel,
    StickyActionBar,
    Text,
} from '@consus/react-ui';
import {FormInput, SubmitButton} from '@consus/react-forms';
import {Pokemon} from '../collections/collection.interface';
import {useAllPokemons} from '../pokes/pokemon.hooks';
import {PokemonsTypehead} from '../core/components/PokemonsTypehead/PokemonsTypehead';
import {PokemonForm} from './pokemonForm.interface';
import {usePokemonForm, useSavePokemonForm, useUpdatePokemonForm} from './pokemonForm.hooks';
import {PokemonImage} from '../pokes/components/PokemonImage/PokemonImage';
import {NotifierService} from '../shared/notifier.service';
import {history} from '../shared/history';
import {displayPokemon} from '../home/pokemon.utils';
import styles from './PokemonFormFormPage.module.css';

const validationSchema = Yup.object().shape({
    id: Yup.number().required('El id es requerido'),
    name: Yup.string().trim().required('El nombre es requerido'),
    pokemonId: Yup.number(),
    pokemonName: Yup.string(),
    order: Yup.number(),
    image: Yup.object().shape({
        normal: Yup.string().nullable(),
        shiny: Yup.string().nullable(),
    }),
});

const emptyForm: PokemonForm = {
    id: 0,
    name: '',
    pokemonId: 0,
    pokemonName: '',
    order: 0,
    image: {normal: '', shiny: ''},
};

/**
 * Alta y edición de una forma de pokémon.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Guarda a través de `useSavePokemonForm` / `useUpdatePokemonForm` en vez de
 *   llamar al servicio directo. Los hooks invalidan la caché de `react-query`;
 *   sin eso, al volver al listado seguía viéndose lo viejo hasta que algo
 *   disparara un refetch.
 * · Tiene encabezado propio, "Cancelar" —que no existía— y el guardar en una
 *   `StickyActionBar` en vez de un botón al fondo de la página.
 * · Los campos están agrupados en secciones. Eran siete controles apilados sin
 *   nada que dijera cuáles van juntos.
 * · Mientras carga la forma que se está editando muestra un esqueleto. Antes
 *   hacía `return null`: pantalla en blanco, sin siquiera el título.
 * · La vista previa muestra las DOS imágenes. Sólo se veía la normal, así que
 *   una URL shiny mal pegada no se notaba hasta salir de la pantalla.
 */
export const PokemonFormFormPage = () => {
    const {id = ''} = useParams<{id: string}>();
    const isEditing = !!id;

    const [existingForm, loadingForm] = usePokemonForm(id);
    const [pokemons] = useAllPokemons();
    const [savePokemonForm] = useSavePokemonForm();
    const [updatePokemonForm] = useUpdatePokemonForm();

    const handleSubmit = async (values: PokemonForm) => {
        try {
            if (isEditing) {
                await updatePokemonForm(values);
                NotifierService.showSuccess('Forma de Pokémon actualizada correctamente');
            } else {
                await savePokemonForm(values);
                NotifierService.showSuccess('Forma de Pokémon guardada correctamente');
            }
            history.push('/pokemon-forms');
        } catch (e) {
            /* Los hooks ya notifican el error con su mensaje específico —nombre
               repetido, por ejemplo—, así que acá sólo hay que no navegar. */
            console.error(e);
        }
    };

    const loading = isEditing && loadingForm;

    return (
        <PageContainer rhythm={'none'} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'} className={styles.headerRow}>
                    <PageHeaderTitle title={isEditing ? 'Editar forma' : 'Nueva forma'}
                                     subtitle={isEditing
                                         ? existingForm && displayPokemon(existingForm)
                                         : 'Una variante de un pokémon: mega, gigamax, regional…'}/>
                </PageHeaderRow>
            </PageHeaderBar>

            {loading ? (
                <div className={styles.body}>
                    <SkeletonInputWithLabel/>
                    <SkeletonInputWithLabel/>
                    <SkeletonInputWithLabel/>
                </div>
            ) : (
                <Formik initialValues={isEditing && existingForm ? {...existingForm} : emptyForm}
                        validationSchema={validationSchema}
                        enableReinitialize={true}
                        onSubmit={handleSubmit}>
                    {({values, setFieldValue}) => (
                        <Form className={styles.form}>
                            <div className={styles.body}>
                                <Card as={'section'} className={styles.section}>
                                    <div className={styles.sectionHead}>
                                        <Overline tag={'h2'}>Pokémon</Overline>
                                        <Text size={'xs'} color={'muted'}>De cuál es esta forma.</Text>
                                    </div>

                                    <PokemonsTypehead pokemons={pokemons}
                                                      label={'Buscar pokémon'}
                                                      placeholder={'Escribí un nombre o un número…'}
                                                      onSelectPokemon={(pokemon: Pokemon) => {
                                                          setFieldValue('pokemonId', pokemon.id);
                                                          setFieldValue('pokemonName', pokemon.name);
                                                      }}/>

                                    {/* Era un `Text` suelto; un badge deja claro que
                                        es el resultado de lo que se acaba de elegir. */}
                                    {!!values.pokemonName && (
                                        <div>
                                            <Badge intent={'brand'} variant={'soft'} size={'sm'}>
                                                {displayPokemon({name: values.pokemonName})} · #{values.pokemonId}
                                            </Badge>
                                        </div>
                                    )}
                                </Card>

                                <Card as={'section'} className={styles.section}>
                                    <div className={styles.sectionHead}>
                                        <Overline tag={'h2'}>Identificación</Overline>
                                        <Text size={'xs'} color={'muted'}>
                                            El orden decide en qué lugar aparece entre las formas del mismo pokémon.
                                        </Text>
                                    </div>

                                    <FormInput name={'id'} label={'ID'} type={'number'}/>
                                    <FormInput name={'name'} label={'Nombre'}/>
                                    <FormInput name={'order'} label={'Orden'} type={'number'}/>
                                </Card>

                                <Card as={'section'} className={styles.section}>
                                    <div className={styles.sectionHead}>
                                        <Overline tag={'h2'}>Imágenes</Overline>
                                        <Text size={'xs'} color={'muted'}>Las dos direcciones del sprite.</Text>
                                    </div>

                                    <FormInput name={'image.normal'} label={'Imagen normal (URL)'} placeholder={'https://…'}/>
                                    <FormInput name={'image.shiny'} label={'Imagen shiny (URL)'} placeholder={'https://…'}/>

                                    <div className={styles.previews}>
                                        <div className={styles.preview}>
                                            <Overline>Normal</Overline>
                                            {values.image?.normal
                                                ? <PokemonImage size={96} src={values.image.normal} alt={''}/>
                                                : <Text size={'xs'} color={'fade'}>Sin imagen</Text>}
                                        </div>
                                        <div className={styles.preview}>
                                            <Overline>Shiny</Overline>
                                            {values.image?.shiny
                                                ? <PokemonImage size={96} src={values.image.shiny} alt={''}/>
                                                : <Text size={'xs'} color={'fade'}>Sin imagen</Text>}
                                        </div>
                                    </div>
                                </Card>
                            </div>

                            <StickyActionBar>
                                {/* La barra llega a los bordes de la página, pero sus
                                    acciones se acotan al ancho del formulario: con el
                                    botón contra el borde de un monitor ancho quedaba
                                    lejísimos del campo que se está completando. */}
                                <div className={styles.actions}>
                                    <LinkButton to={'/pokemon-forms'} variant={'ghost'} intent={'neutral'}>
                                        Cancelar
                                    </LinkButton>
                                    <SubmitButton intent={'brand'} withLoader={true}>
                                        {isEditing ? 'Guardar cambios' : 'Crear forma'}
                                    </SubmitButton>
                                </div>
                            </StickyActionBar>
                        </Form>
                    )}
                </Formik>
            )}
        </PageContainer>
    );
};
