import {useEffect, useMemo, useState} from 'react';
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
import {useInView} from 'react-intersection-observer';
import {Pokemon, PokemonVariant} from '../collections/collection.interface';
import {VariantSwitch} from '../collections/components/VariantSwitch/VariantSwitch';
import {useQueryFilters} from '../core/hooks/useQueryFilters';
import {displayPokemon} from '../home/pokemon.utils';
import {useAllPokemonsSorted} from './pokemonOverview.hooks';
import {PokemonOverviewCard} from './components/PokemonOverviewCard';
import {PokemonOverviewSkeleton} from './components/PokemonOverviewSkeleton';
import styles from './PokemonOverviewPage.module.css';

/*
 * Cuántas tarjetas se agregan por tanda. Son más de mil pokémon, cada uno con su
 * imagen: dibujarlos todos de una traba el primer render y dispara mil pedidos de
 * imagen aunque sólo se vean veinte.
 */
const PAGE_SIZE = 120;

/**
 * Todos los pokémon, para entrar al detalle de cualquiera.
 *
 * ─── Por qué la búsqueda va en la URL ────────────────────────────────────────
 * El recorrido natural de esta pantalla es buscar, entrar a un pokémon y volver.
 * Con la búsqueda en un `useState`, volver la borraba y había que escribirla de
 * nuevo para mirar el siguiente. En la query string sobrevive al ida y vuelta.
 *
 * ─── Qué acepta el buscador ──────────────────────────────────────────────────
 * El nombre —en slug de la PokeAPI o como se muestra— y el número nacional
 * exacto. Varios nombres separados por `|` también, que es el formato que copia
 * el botón de la pokédex.
 */
export const PokemonOverviewPage = () => {
    const [pokemons, loading] = useAllPokemonsSorted();
    const {params, setFilter} = useQueryFilters();
    const search = (params.q as string) ?? '';
    const variant: PokemonVariant = params.variant === 'shiny' ? 'shiny' : 'normal';

    const filtered = useMemo(() => {
        const terms = search.split('|').map((term) => term.trim().toLowerCase()).filter(Boolean);
        if (terms.length === 0) return pokemons;
        return pokemons.filter((pokemon: Pokemon) => {
            const slug = pokemon.name.toLowerCase();
            const shown = displayPokemon(pokemon).toLowerCase();
            return terms.some((term) => slug.includes(term) || shown.includes(term) || String(pokemon.id) === term);
        });
    }, [pokemons, search]);

    const [visible, setVisible] = useState(PAGE_SIZE);
    const {ref: loadMoreRef, inView} = useInView({rootMargin: '400px'});

    /* Una búsqueda nueva vuelve a la primera tanda. */
    useEffect(() => setVisible(PAGE_SIZE), [search]);

    useEffect(() => {
        if (inView && visible < filtered.length) setVisible((current) => current + PAGE_SIZE);
    }, [inView, visible, filtered.length]);

    return (
        <PageContainer rhythm={'none'} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'}>
                    <PageHeaderTitle title={'Pokemon Overview'}
                                     subtitle={loading
                                         ? 'Cargando…'
                                         : search
                                             ? `${filtered.length} de ${pokemons.length} pokémon`
                                             : `${pokemons.length} pokémon`}/>
                    <SearchField value={search}
                                 onChange={(next) => setFilter('q', next)}
                                 placeholder={'Nombre o número…'}
                                 width={260}/>
                </PageHeaderRow>

                <PageHeaderRow>
                    <LabeledControl label={'Sprites'}>
                        <VariantSwitch/>
                    </LabeledControl>
                </PageHeaderRow>
            </PageHeaderBar>

            <div className={styles.body}>
                <SkeletonLoader loading={loading} skeleton={<PokemonOverviewSkeleton/>}>
                    {filtered.length === 0 ? (
                        <EmptyState title={'Ningún pokémon coincide'}
                                    description={'Probá con otro nombre o con el número nacional.'}
                                    variant={'plain'}
                                    headingLevel={2}
                                    action={<Button variant={'outline'} onClick={() => setFilter('q', '')}>Ver todos</Button>}/>
                    ) : (
                        <>
                            <AutoGrid minItemWidth={140} gap={'md'}>
                                {filtered.slice(0, visible).map((pokemon: Pokemon) => (
                                    <PokemonOverviewCard key={pokemon.id} pokemon={pokemon} variant={variant}/>
                                ))}
                            </AutoGrid>
                            {visible < filtered.length && <div ref={loadMoreRef} className={styles.sentinel}/>}
                        </>
                    )}
                </SkeletonLoader>
            </div>
        </PageContainer>
    );
};
