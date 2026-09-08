import {useEffect, useState} from 'react';
import {Form, Formik, useFormikContext} from 'formik';
import * as Yup from 'yup';
import {Button, Card, Heading, LabeledControl, SegmentedControl, Text} from '@consus/react-ui';
import {faTrash} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {Pokeball} from '../../pokeballs/pokeball.interface';
import {PokemonGender, PokemonPokeballs, PokemonVariant} from '../pokemonPokeballs.interface';
import {PokeballImage} from '../../pokeballs/components/PokeballImage';
import {Pokemon, PokemonForm} from '../../collections/collection.interface';
import {displayPokemon} from '../../home/pokemon.utils';
import {PokemonImage} from '../../pokes/components/PokemonImage/PokemonImage';
import styles from './PokemonPokeballForm.module.css';

interface Props {
    pokemon: Pokemon;
    initialValues: PokemonPokeballs;
    pokeballs: Pokeball[];
    loading: boolean;
    onSubmit: (values: PokemonPokeballs) => Promise<unknown>;
    onDelete?: (doc: PokemonPokeballs) => Promise<unknown>;
    onFormChange?: (formName: string | null) => void;
    onVariantChange?: (variant: string) => void;
}

const validationSchema = Yup.object().shape({
    variant: Yup.mixed<PokemonVariant>().oneOf(['normal', 'shiny']).required(),
    gender: Yup.mixed<NonNullable<PokemonGender>>().nullable(),
    formName: Yup.string().nullable(),
    pokeballKeys: Yup.array().of(Yup.string().required()).min(1, 'Elegí al menos una pokeball'),
});

const GENDERS: {value: string; label: string}[] = [
    {value: 'none', label: 'Sin género'},
    {value: 'male', label: 'Macho'},
    {value: 'female', label: 'Hembra'},
];

const VARIANTS: {value: PokemonVariant; label: string}[] = [
    {value: 'normal', label: 'Normal'},
    {value: 'shiny', label: 'Shiny'},
];

/**
 * Avisa hacia afuera cuando cambian la forma o la variante elegidas.
 *
 * ─── Por qué es un componente y no dos `useEffect` sueltos ───────────────────
 * Estaban adentro del render prop de `Formik`, que es una FUNCIÓN y no un
 * componente: los hooks quedaban registrados contra el componente de afuera. Que
 * funcionara dependía de que la función se llamara siempre en el mismo orden y
 * la misma cantidad de veces. Dentro de un componente de verdad, el contrato de
 * los hooks se cumple solo.
 */
const NotifySelection = ({onFormChange, onVariantChange}: Pick<Props, 'onFormChange' | 'onVariantChange'>) => {
    const {values} = useFormikContext<PokemonPokeballs>();

    useEffect(() => {
        onFormChange?.(values.formName || null);
    }, [values.formName]);

    useEffect(() => {
        onVariantChange?.(values.variant);
    }, [values.variant]);

    return null;
};

export const PokemonPokeballForm = ({
                                        pokemon,
                                        initialValues,
                                        pokeballs,
                                        loading,
                                        onSubmit,
                                        onDelete,
                                        onFormChange,
                                        onVariantChange,
                                    }: Props) => {
    const [recents, setRecents] = useState<string[][]>([]);

    useEffect(() => {
        const stored = localStorage.getItem('recent-pokeball-keys');
        if (stored) setRecents(JSON.parse(stored));
    }, []);

    const saveToRecents = (pokeballKeys: string[]) => {
        const next = [
            pokeballKeys,
            ...recents.filter((r) => JSON.stringify(r) !== JSON.stringify(pokeballKeys)),
        ].slice(0, 5);
        setRecents(next);
        localStorage.setItem('recent-pokeball-keys', JSON.stringify(next));
    };

    const handleSubmit = async (values: PokemonPokeballs, {setSubmitting}: any) => {
        setSubmitting(true);
        try {
            await onSubmit(values);
            saveToRecents(values.pokeballKeys);
        } finally {
            setSubmitting(false);
        }
    };

    const toggle = (keys: string[], pokeballKey: string) =>
        keys.includes(pokeballKey) ? keys.filter((k) => k !== pokeballKey) : [...keys, pokeballKey];

    return (
        <Card as={'section'} className={styles.card}>
            <Formik enableReinitialize
                    initialValues={initialValues}
                    validationSchema={validationSchema}
                    onSubmit={handleSubmit}>
                {({values, errors, touched, setFieldValue, isSubmitting}) => (
                    <Form className={styles.form}>
                        <NotifySelection onFormChange={onFormChange} onVariantChange={onVariantChange}/>

                        <div className={styles.head}>
                            <PokemonImage className={styles.pokemonImage}
                                          size={'small'}
                                          src={pokemon.forms?.find((f) => f.name === values.formName)?.image?.[values.variant]
                                              || pokemon.image[values.variant]}
                                          alt={pokemon.name}/>
                            <Heading level={2} size={'sm'}>{displayPokemon(pokemon)}</Heading>
                        </div>

                        {/* Género y variante eran filas de botones que se pintaban
                            `primary`/`secondary` a mano. Un segmentado dice sin
                            ambigüedad que las opciones son excluyentes y cuál está
                            elegida, y resuelve el teclado y el ARIA. */}
                        <LabeledControl label={'Género'} direction={'column'}>
                            <SegmentedControl label={'Género del pokémon'}
                                              size={'sm'}
                                              value={values.gender ?? 'none'}
                                              onChange={(next) => setFieldValue('gender', next === 'none' ? null : next)}
                                              options={GENDERS}/>
                        </LabeledControl>

                        <LabeledControl label={'Variante'} direction={'column'}>
                            <SegmentedControl label={'Variante del pokémon'}
                                              size={'sm'}
                                              value={values.variant}
                                              onChange={(next) => setFieldValue('variant', next)}
                                              options={VARIANTS}/>
                        </LabeledControl>

                        {pokemon.forms?.length > 1 && (
                            <LabeledControl label={'Forma'} direction={'column'}>
                                <div className={styles.forms} role={'group'} aria-label={'Forma del pokémon'}>
                                    {pokemon.forms.map((form: PokemonForm) => (
                                        <button key={form.name}
                                                type={'button'}
                                                className={styles.formOption}
                                                data-active={values.formName === form.name || undefined}
                                                aria-pressed={values.formName === form.name}
                                                onClick={() => setFieldValue('formName', form.name)}>
                                            <PokemonImage className={styles.formImage}
                                                          size={48}
                                                          src={form.image?.[values.variant] || pokemon.image[values.variant]}
                                                          alt={''}/>
                                            <Text size={'xxs'} textAlign={'center'}>{displayPokemon(form)}</Text>
                                        </button>
                                    ))}
                                </div>
                            </LabeledControl>
                        )}

                        <LabeledControl label={`Pokeballs (${values.pokeballKeys.length})`} direction={'column'}>
                            {/* Eran `<img onClick>` sin `key` en el map —React se
                                quejaba— y sin forma de saber cuál estaba elegida más
                                allá de la escala. Ahora cada una es un botón con
                                `aria-pressed` y su nombre accesible. */}
                            <div className={styles.pokeballs} role={'group'} aria-label={'Pokeballs asociadas'}>
                                {pokeballs.map((pokeball) => {
                                    const order = values.pokeballKeys.indexOf(pokeball.key);
                                    const selected = order !== -1;
                                    return (
                                        <button key={pokeball.key}
                                                type={'button'}
                                                className={styles.pokeballOption}
                                                aria-pressed={selected}
                                                aria-label={pokeball.name}
                                                title={pokeball.name}
                                                onClick={() => setFieldValue('pokeballKeys', toggle(values.pokeballKeys, pokeball.key))}>
                                            <PokeballImage pokeball={pokeball} active={selected} order={order + 1}/>
                                        </button>
                                    );
                                })}
                            </div>
                            {touched.pokeballKeys && typeof errors.pokeballKeys === 'string' && (
                                <Text size={'xs'} intent={'danger'}>{errors.pokeballKeys}</Text>
                            )}
                        </LabeledControl>

                        {recents.length > 0 && (
                            <LabeledControl label={'Combinaciones recientes'} direction={'column'}>
                                <div className={styles.recents}>
                                    {recents.map((keys, index) => (
                                        <button key={index}
                                                type={'button'}
                                                className={styles.recentRow}
                                                aria-label={`Usar ${keys.length} pokeballs recientes`}
                                                onClick={() => setFieldValue('pokeballKeys', keys)}>
                                            {keys.map((key) => {
                                                const pokeball = pokeballs.find((p) => p.key === key);
                                                return pokeball
                                                    ? <PokeballImage key={key} pokeball={pokeball}/>
                                                    : null;
                                            })}
                                        </button>
                                    ))}
                                </div>
                            </LabeledControl>
                        )}

                        <div className={styles.actions}>
                            {!!onDelete && !!values._id && (
                                <Button type={'button'}
                                        variant={'ghost'}
                                        intent={'danger'}
                                        size={'sm'}
                                        iconStart={<FontAwesomeIcon icon={faTrash}/>}
                                        onClick={() => onDelete(values)}>
                                    Eliminar
                                </Button>
                            )}
                            <Button type={'submit'} loading={isSubmitting || loading}>Guardar asociación</Button>
                        </div>
                    </Form>
                )}
            </Formik>
        </Card>
    );
};
