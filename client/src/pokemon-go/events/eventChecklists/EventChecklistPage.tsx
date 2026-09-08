import {useMemo} from 'react';
import {useParams} from 'react-router-dom';
import {
    Button,
    EmptyState,
    LabeledControl,
    Meter,
    PageContainer,
    PageHeaderBar,
    PageHeaderRow,
    PageHeaderTitle,
    SkeletonLoader,
    SkeletonSquare,
    Text,
} from '@consus/react-ui';
import {useEventChecklist} from './eventChecklist.hooks';
import {usePokesByIds} from '../../../pokes/pokemon.hooks';
import {filterEventChecklist, getChecklistProgress, getEventPokemons, getPokemonIds} from './eventChecklist.utils';
import {EventPokemonsSection} from './components/EventPokemonsSection/EventPokemonsSection';
import {useUpdateUserPokemonEventChecklist, useUserEventChecklist} from './userEventChecklist.hooks';
import {StatusChips} from '../../../core/components/StatusFilter/StatusChips';
import {useQueryFilters} from '../../../core/hooks/useQueryFilters';
import {PokemonFilterName} from '../../../groups/components/PokemonFilterName';
import styles from './EventChecklistPage.module.css';

/**
 * El detalle de una lista de evento: los pokémon que se van marcando.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · El nombre de la lista es el `<h1>`, y va ARRIBA. Era un `Text size="xlg"`
 *   renderizado DESPUÉS de los filtros, así que la pantalla empezaba con un
 *   buscador sin decir de qué.
 * · Hay una barra de progreso. Es una lista para tachar y no había forma de
 *   saber cuánto faltaba sin recorrerla entera.
 * · El filtrado es un `useMemo` y no dos efectos. El que reaccionaba a los
 *   filtros no dependía de `pokes` ni del progreso del usuario: al entrar con un
 *   filtro puesto en la URL, o al terminar de cargar los pokémon, la lista se
 *   mostraba sin filtrar.
 * · Las secciones arrancan abiertas. Con `initialOpen={false}` uno filtraba por
 *   estado y no pasaba nada visible: los resultados estaban adentro de cinco
 *   acordeones cerrados.
 * · El filtro de estado usa los chips nuevos, y hay estado vacío cuando el
 *   filtro no deja nada.
 */
export const EventChecklistPage = () => {
    const {id = ''} = useParams<{id: string}>();

    const [eventChecklist, loadingChecklist] = useEventChecklist(id);
    const [pokes, loadingPokes] = usePokesByIds(getPokemonIds(eventChecklist));
    const [userEventChecklist, loadingUserChecklist] = useUserEventChecklist(eventChecklist?.key);
    const [updateUserEventPokemon] = useUpdateUserPokemonEventChecklist(eventChecklist?.key);

    const {params, selectFilter, clearFilters} = useQueryFilters();
    const userPokes = userEventChecklist?.pokemons || [];

    const filtered = useMemo(() => {
        if (!eventChecklist) return undefined;
        return filterEventChecklist(eventChecklist, userPokes, pokes, {
            name: params.name as string,
            status: params.status as string,
        });
    }, [eventChecklist, userPokes, pokes, params.name, params.status]);

    const progress = useMemo(
        () => getChecklistProgress(eventChecklist, userPokes),
        [eventChecklist, userPokes]);

    /* Con filtros puestos puede no quedar ni un pokémon en ninguna sección. */
    const visibleCount = useMemo(() => getEventPokemons(filtered).length, [filtered]);
    const hasFilters = !!params.name || !!params.status;

    const commonSectionProps = {
        pokes,
        userPokes,
        loadingUserPoke: loadingUserChecklist,
        onUpdateUserPoke: updateUserEventPokemon,
    };

    return (
        <PageContainer rhythm={'none'} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'}>
                    <PageHeaderTitle title={eventChecklist?.name ?? 'Event checklist'}
                                     subtitle={loadingChecklist
                                         ? 'Cargando…'
                                         : `${progress.done} de ${progress.total} conseguidos`}/>
                    <div className={styles.search}><PokemonFilterName/></div>
                </PageHeaderRow>

                <PageHeaderRow align={'center'}>
                    <LabeledControl label={'Estado'}>
                        <StatusChips selected={params.status as string}
                                     onChange={(next) => selectFilter('status', next ?? '')}/>
                    </LabeledControl>

                    {/* El progreso al lado de los filtros y no adentro del cuerpo:
                        sigue a la vista mientras se recorre la lista, que es
                        cuando importa. */}
                    <div className={styles.progress}>
                        {/* El número al lado y no sólo en la barra: una barra de
                            color no dice nada por sí sola (WCAG 1.4.1). */}
                        <Text size={'xs'} color={'muted'} className={styles.progressText}>
                            {progress.done} / {progress.total}
                        </Text>
                        <Meter className={styles.meter}
                               value={progress.done}
                               max={progress.total || 1}
                               label={'Progreso de la lista'}
                               valueText={`${progress.done} de ${progress.total} conseguidos`}
                               intent={'success'}/>
                    </div>
                </PageHeaderRow>
            </PageHeaderBar>

            <div className={styles.body}>
                <SkeletonLoader loading={loadingChecklist || loadingPokes}
                                skeleton={<SkeletonSquare height={'420px !important'}/>}>
                    {!filtered ? (
                        <EmptyState title={'No encontramos esta lista'}
                                    variant={'plain'}
                                    headingLevel={2}/>
                    ) : visibleCount === 0 ? (
                        <EmptyState title={'Ningún pokémon coincide'}
                                    description={'Probá con otro nombre o con otro estado.'}
                                    variant={'plain'}
                                    headingLevel={2}
                                    action={hasFilters
                                        ? <Button variant={'outline'} onClick={() => clearFilters(['status', 'name'])}>
                                            Quitar los filtros
                                        </Button>
                                        : undefined}/>
                    ) : (
                        <>
                            <EventPokemonsSection pokemonsSection={filtered.biomes}
                                                  title={'Biomas'}
                                                  type={'biome'}
                                                  {...commonSectionProps}/>
                            <EventPokemonsSection pokemonsSection={[filtered.commons]}
                                                  title={'Generales'}
                                                  type={'common'}
                                                  {...commonSectionProps}/>
                            <EventPokemonsSection pokemonsSection={filtered.raids}
                                                  title={'Raids'}
                                                  type={'raid'}
                                                  {...commonSectionProps}/>
                            <EventPokemonsSection pokemonsSection={filtered.eggs}
                                                  title={'Huevos'}
                                                  type={'egg'}
                                                  {...commonSectionProps}/>
                            {filtered.unowns?.pokemons?.length > 0 && (
                                <EventPokemonsSection pokemonsSection={[filtered.unowns]}
                                                      title={'Unowns'}
                                                      type={'unown'}
                                                      {...commonSectionProps}/>
                            )}
                        </>
                    )}
                </SkeletonLoader>
            </div>
        </PageContainer>
    );
};
