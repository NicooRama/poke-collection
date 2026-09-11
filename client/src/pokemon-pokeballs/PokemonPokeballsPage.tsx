import {useEffect, useMemo, useRef, useState} from 'react';
import {useQuery} from 'react-query';
import {
    AutoGrid,
    Button,
    EmptyState,
    LabeledControl,
    PageContainer,
    PageHeaderBar,
    PageHeaderRow,
    PageHeaderTitle,
    SearchField,
    SkeletonLoader,
} from '@consus/react-ui';
import {Pokemon} from '../collections/collection.interface';
import {usePokeballs} from '../pokeballs/pokeball.hooks';
import {getPokemons} from '../pokes/pokemon.service';
import {PokemonPokeballForm} from './components/PokemonPokeballForm';
import {PokemonPickerCard} from './components/PokemonPickerCard';
import {PokemonPickerSkeleton} from './components/PokemonPickerSkeleton';
import {
    usePokemonPokeballsFor,
    useRemovePokemonPokeballs,
    useSavePokemonPokeballs,
} from './pokemonPokeballs.hooks';
import {PokemonGender, PokemonPokeballs} from './pokemonPokeballs.interface';
import {VariantSwitch} from '../collections/components/VariantSwitch/VariantSwitch';
import {useQueryParams} from '../core/router.hooks';
import {useIsAdmin} from '../authentication/role/role.hooks';
import styles from './PokemonPokeballsPage.module.css';

/**
 * Qué pokeballs le corresponden a cada pokémon.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Tiene encabezado, y dice de qué es la pantalla. El título era un `Text` que
 *   decía "Selecciona un Pokémon" — una instrucción, no un nombre — y no era un
 *   encabezado para un lector.
 * · La lista de pokémon la trae `react-query` como el resto de la app. Estaba en
 *   un `useEffect` con estado local: se volvía a pedir en cada montaje, sin
 *   caché ni reintentos.
 * · Las tarjetas son botones. Eran `div` con `onClick`: no las alcanzaba el
 *   teclado ni las anunciaba un lector, y no se veía cuál estaba elegida.
 * · Hay estado vacío cuando la búsqueda no encuentra nada, y un esqueleto de
 *   verdad mientras carga — el `SkeletonLoader` recibía un `<div/>` vacío, así
 *   que la pantalla quedaba en blanco sin explicar que estaba trabajando.
 */
export const PokemonPokeballsPage = () => {
    const {data: pokemons = [], isLoading: loadingPokemons} = useQuery(
        ['pokes', 'all-sorted'],
        async () => {
            const data = await getPokemons();
            return [...data].sort((a: Pokemon, b: Pokemon) => a.specieId - b.specieId);
        },
    );

    const [selectedPokemon, setSelectedPokemon] = useState<Pokemon | null>(null);
    const sideRef = useRef<HTMLDivElement>(null);
    const [search, setSearch] = useState('');

    const [pokeballs, loadingPokeballs] = usePokeballs();
    const [isAdmin] = useIsAdmin();
    const [saveAssociation, saving] = useSavePokemonPokeballs();
    const [removeAssociation, removing] = useRemovePokemonPokeballs();

    const [gender, setGender] = useState<PokemonGender | null>(null);
    const {variant: urlVariant = 'normal'} = useQueryParams();
    const [variantOverride, setVariantOverride] = useState<string | null>(null);
    const variant = variantOverride || urlVariant;
    const [formName, setFormName] = useState<string | null>(null);

    const [currentAssociation, loadingAssociation] = usePokemonPokeballsFor(
        selectedPokemon?.id || null,
        gender,
        variant,
        formName,
    );

    useEffect(() => {
        if (selectedPokemon) {
            setGender((selectedPokemon as any).gender || null);
            setFormName(selectedPokemon.form || null);
            setVariantOverride(null);
        }
    }, [selectedPokemon]);

    useEffect(() => {
        setVariantOverride(null);
    }, [urlVariant]);

    /*
     * Trae el panel a la vista al elegir un pokémon.
     *
     * En mobile el panel va arriba de la grilla, así que al tocar una tarjeta de
     * la mitad de la lista lo que se acaba de pedir queda fuera de pantalla. En
     * desktop no hace nada: 'nearest' no scrollea lo que ya se ve.
     */
    useEffect(() => {
        if (selectedPokemon) sideRef.current?.scrollIntoView({block: 'nearest', behavior: 'smooth'});
    }, [selectedPokemon]);

    const initialValues: PokemonPokeballs | null = useMemo(() => {
        if (!selectedPokemon) return null;

        return {
            _id: currentAssociation?._id,
            pokemonId: selectedPokemon.id,
            gender,
            variant,
            formName: formName || currentAssociation?.formName || selectedPokemon.forms?.[0]?.name || null,
            pokeballKeys: currentAssociation?.pokeballKeys || [],
        };
    }, [selectedPokemon, currentAssociation, gender, variant, formName]);

    /* El buscador acepta el nombre, el número nacional exacto o el id de la
       cadena evolutiva, que es lo que trae a la familia entera de una. */
    const filteredPokemons = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return pokemons;
        return pokemons.filter((pokemon: Pokemon) =>
            pokemon.name.toLowerCase().includes(term) ||
            pokemon.id.toString() === term ||
            pokemon.evolutionChainId?.toString() === term);
    }, [pokemons, search]);

    return (
        <PageContainer rhythm={'none'} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'}>
                    <PageHeaderTitle title={'Pokeballs por Pokémon'}
                                     subtitle={loadingPokemons
                                         ? 'Cargando…'
                                         : `${filteredPokemons.length} de ${pokemons.length} pokémon`}/>
                    <SearchField value={search}
                                 onChange={setSearch}
                                 placeholder={'Nombre, número o familia…'}
                                 width={260}/>
                </PageHeaderRow>

                <PageHeaderRow>
                    <LabeledControl label={'Sprites'}>
                        <VariantSwitch/>
                    </LabeledControl>
                </PageHeaderRow>
            </PageHeaderBar>

            <div className={styles.body} data-no-side={!isAdmin || undefined}>
                <div className={styles.list}>
                    <SkeletonLoader loading={loadingPokemons} skeleton={<PokemonPickerSkeleton/>}>
                        {filteredPokemons.length === 0 ? (
                            <EmptyState title={'Ningún pokémon coincide'}
                                        description={'Probá con otro nombre, con el número nacional o con el id de la familia.'}
                                        variant={'plain'}
                                        headingLevel={2}
                                        action={<Button variant={'outline'} onClick={() => setSearch('')}>Ver todos</Button>}/>
                        ) : (
                            <AutoGrid minItemWidth={140} gap={'md'}>
                                {filteredPokemons.map((pokemon: Pokemon) => (
                                    <PokemonPickerCard key={`${pokemon.id}-${pokemon.form ?? ''}`}
                                                       pokemon={pokemon}
                                                       variant={variant}
                                                       active={selectedPokemon?.id === pokemon.id}
                                                       onSelect={isAdmin ? () => setSelectedPokemon(pokemon) : undefined}/>
                                ))}
                            </AutoGrid>
                        )}
                    </SkeletonLoader>
                </div>

                {isAdmin && (
                    <div className={styles.side} ref={sideRef}>
                        {selectedPokemon && initialValues ? (
                            <PokemonPokeballForm pokemon={selectedPokemon}
                                                 initialValues={initialValues}
                                                 pokeballs={pokeballs}
                                                 loading={loadingAssociation || saving || removing || loadingPokeballs}
                                                 onSubmit={saveAssociation}
                                                 onDelete={currentAssociation
                                                     ? (doc) => removeAssociation(doc._id as string)
                                                     : undefined}
                                                 onFormChange={setFormName}
                                                 onVariantChange={setVariantOverride}/>
                        ) : (
                            <EmptyState title={'Elegí un pokémon'}
                                        description={'Tocá una tarjeta para configurar qué pokeballs le corresponden.'}
                                        headingLevel={2}/>
                        )}
                    </div>
                )}
            </div>
        </PageContainer>
    );
};
