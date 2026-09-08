import {FieldArray, Form, Formik} from 'formik';
import * as Yup from 'yup';
import {Card, IconButton, LinkButton, Overline, StickyActionBar, Text} from '@consus/react-ui';
import {faMinus, faPlus} from '@fortawesome/free-solid-svg-icons';
import {FormInput, FormRadioGroup, SubmitButton} from '@consus/react-forms';
import {EventChecklist} from '../../eventChecklist.interface';
import {Pokemon} from '../../../../../collections/collection.interface';
import {emptyCommons, emptyEgg, emptyRaid, newBiome} from '../../eventChecklist.utils';
import {EventPokemonsForm} from '../../../components/EventPokemonsForm/EventPokemonsForm';
import {EventChecklistFormSection} from '../../../components/EventChecklistFormSection/EventChecklistFormSection';
import {eggLevels, mapEventPokemons, raidLevels} from '../../../event.utils';
import styles from './EventChecklistForm.module.css';

interface EventChecklistFormProps {
    pokemons: Pokemon[];
    eventChecklist?: EventChecklist;
    /** Cambia el texto del botón y a dónde vuelve "Cancelar". */
    editMode?: boolean;
    onSubmit: (values: any) => Promise<void>;
}

const eventPokemonsSchema = Yup.array().of(Yup.object().shape({
    id: Yup.string().required(),
    description: Yup.string(),
}));

const validationSchema = () => Yup.object().shape({
    key: Yup.string().trim().required('Poné un identificador'),
    name: Yup.string().trim().required('Poné un título'),
    commons: Yup.object().shape({pokemons: eventPokemonsSchema}),
    biomes: Yup.array().of(Yup.object().shape({
        name: Yup.string().required('Poné un nombre'),
        schedules: Yup.array().of(Yup.array().of(Yup.string())),
        pokemons: eventPokemonsSchema,
    })),
    raids: Yup.array().of(Yup.object().shape({
        level: Yup.number().required('Elegí un nivel'),
        schedules: Yup.array().of(Yup.array().of(Yup.string())),
        pokemons: eventPokemonsSchema,
    })),
    eggs: Yup.array().of(Yup.object().shape({
        km: Yup.number().required('Elegí los kms'),
        schedules: Yup.array().of(Yup.array().of(Yup.string())),
        pokemons: eventPokemonsSchema,
    })),
    unowns: Yup.object().shape({pokemons: eventPokemonsSchema}),
});

const initialValues = (eventChecklist?: EventChecklist, pokemons: Pokemon[] = []) => {
    if (!eventChecklist) {
        return {
            key: '',
            name: '',
            commons: emptyCommons(),
            biomes: [],
            raids: [],
            eggs: [],
            unowns: emptyCommons(),
        };
    }

    return {
        key: eventChecklist.key,
        name: eventChecklist.name,
        commons: {pokemons: mapEventPokemons(eventChecklist.commons.pokemons, pokemons)},
        biomes: eventChecklist.biomes.map((biome) => ({
            name: biome.name,
            schedules: biome.schedules,
            pokemons: mapEventPokemons(biome.pokemons, pokemons),
        })),
        raids: eventChecklist.raids.map((raid) => ({
            level: raid.level,
            pokemons: mapEventPokemons(raid.pokemons, pokemons),
        })),
        eggs: eventChecklist.eggs.map((egg) => ({
            km: egg.km,
            pokemons: mapEventPokemons(egg.pokemons, pokemons),
        })),
        unowns: {pokemons: mapEventPokemons(eventChecklist.unowns.pokemons, pokemons)},
    };
};

/**
 * El formulario de una lista de evento.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Cada bloque es una `Card` con su rótulo. Eran divs con un borde gris
 *   hardcodeado (`rgb(224, 224, 224)`, que en tema oscuro no se veía) y un
 *   `Text` en semibold como título.
 * · Guardar vive en una `StickyActionBar` y hay "Cancelar", que no existía. En
 *   un formulario que puede tener veinte biomas, el botón quedaba a varias
 *   pantallas de distancia.
 * · Los horarios tienen `key` en el `map`. El fragmento de afuera no la llevaba
 *   —estaba en el `FlexContainer` de adentro—, así que React se quejaba y
 *   reordenaba mal al borrar un horario del medio.
 * · Los mensajes de validación dejaron de estar vacíos: `required()` sin texto
 *   marca el campo en rojo sin decir qué le falta.
 */
export const EventChecklistForm = ({
                                       pokemons = [],
                                       eventChecklist,
                                       editMode = false,
                                       onSubmit,
                                   }: EventChecklistFormProps) => {
    const handleSubmit = async (values: any, {setSubmitting}: any) => {
        setSubmitting(true);
        try {
            await onSubmit(values);
        } catch (e) {
            console.error(e);
        }
        setSubmitting(false);
    };

    return (
        <Formik initialValues={initialValues(eventChecklist, pokemons)}
                validationSchema={validationSchema()}
                enableReinitialize={true}
                onSubmit={handleSubmit}>
            <Form className={styles.form}>
                <div className={styles.body}>
                    <Card as={'section'} className={styles.section}>
                        <div className={styles.sectionHead}>
                            <Overline tag={'h2'}>Identificación</Overline>
                            <Text size={'xs'} color={'muted'}>
                                El identificador es con lo que se guarda el progreso de cada usuario: no conviene
                                cambiarlo una vez que la lista está en uso.
                            </Text>
                        </div>
                        <FormInput name={'name'} label={'Título'}/>
                        <FormInput name={'key'} label={'Identificador'} helperText={'Sin espacios: halloween-2026'}/>
                    </Card>

                    <Card as={'section'} className={styles.section}>
                        <div className={styles.sectionHead}>
                            <Overline tag={'h2'}>Generales</Overline>
                            <Text size={'xs'} color={'muted'}>Los que aparecen en cualquier lado durante el evento.</Text>
                        </div>
                        <EventPokemonsForm name={'commons.pokemons'} pokemons={pokemons}/>
                    </Card>

                    <EventChecklistFormSection title={'Biomas'}
                                               name={'biomes'}
                                               addDescription={'Agregar bioma'}
                                               itemGenerator={newBiome}>
                        {({index}: {index: number}) => (
                            <div className={styles.itemFields}>
                                <FormInput name={`biomes.${index}.name`} label={'Nombre'}/>

                                <FieldArray name={`biomes.${index}.schedules`}>
                                    {({push, pop, form}) => (
                                        <div className={styles.schedules}>
                                            <Overline>Horarios</Overline>
                                            <div className={styles.scheduleRows}>
                                                {form.values.biomes[index].schedules.map((_: any, scheduleIndex: number) => (
                                                    <div className={styles.scheduleRow} key={scheduleIndex}>
                                                        <FormInput className={styles.scheduleInput}
                                                                   name={`biomes.${index}.schedules.${scheduleIndex}[0]`}
                                                                   placeholder={'Inicio'}/>
                                                        <Text size={'sm'} color={'muted'}>–</Text>
                                                        <FormInput className={styles.scheduleInput}
                                                                   name={`biomes.${index}.schedules.${scheduleIndex}[1]`}
                                                                   placeholder={'Fin'}/>
                                                    </div>
                                                ))}

                                                <div className={styles.scheduleActions}>
                                                    <IconButton type={'button'}
                                                                icon={faPlus}
                                                                variant={'outline'}
                                                                intent={'neutral'}
                                                                mini={true}
                                                                aria-label={'Agregar horario'}
                                                                onClick={() => push(['', ''])}/>
                                                    <IconButton type={'button'}
                                                                icon={faMinus}
                                                                variant={'outline'}
                                                                intent={'neutral'}
                                                                mini={true}
                                                                aria-label={'Quitar el último horario'}
                                                                disabled={form.values.biomes[index].schedules.length === 0}
                                                                onClick={() => pop()}/>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </FieldArray>

                                <EventPokemonsForm name={`biomes.${index}.pokemons`} pokemons={pokemons}/>
                            </div>
                        )}
                    </EventChecklistFormSection>

                    <EventChecklistFormSection title={'Raids'}
                                               name={'raids'}
                                               addDescription={'Agregar raid'}
                                               itemGenerator={emptyRaid}>
                        {({index}: {index: number}) => (
                            <div className={styles.itemFields}>
                                <FormRadioGroup name={`raids.${index}.level`} label={'Nivel'} options={raidLevels}/>
                                <EventPokemonsForm name={`raids.${index}.pokemons`} pokemons={pokemons}/>
                            </div>
                        )}
                    </EventChecklistFormSection>

                    <EventChecklistFormSection title={'Huevos'}
                                               name={'eggs'}
                                               addDescription={'Agregar grupo de huevos'}
                                               itemGenerator={emptyEgg}>
                        {({index}: {index: number}) => (
                            <div className={styles.itemFields}>
                                <FormRadioGroup name={`eggs.${index}.km`} label={'KMs'} options={eggLevels}/>
                                <EventPokemonsForm name={`eggs.${index}.pokemons`} pokemons={pokemons}/>
                            </div>
                        )}
                    </EventChecklistFormSection>

                    <Card as={'section'} className={styles.section}>
                        <div className={styles.sectionHead}>
                            <Overline tag={'h2'}>Unowns</Overline>
                            <Text size={'xs'} color={'muted'}>Las letras disponibles durante el evento.</Text>
                        </div>
                        <EventPokemonsForm name={'unowns.pokemons'} pokemons={pokemons}/>
                    </Card>
                </div>

                <StickyActionBar>
                    <div className={styles.actions}>
                        <LinkButton to={editMode && eventChecklist
                            ? `/go/event-checklist/${eventChecklist._id}`
                            : '/go/event-checklist'}
                                    variant={'ghost'}
                                    intent={'neutral'}>
                            Cancelar
                        </LinkButton>
                        <SubmitButton intent={'brand'} withLoader={true}>
                            {editMode ? 'Guardar cambios' : 'Crear lista'}
                        </SubmitButton>
                    </div>
                </StickyActionBar>
            </Form>
        </Formik>
    );
};
