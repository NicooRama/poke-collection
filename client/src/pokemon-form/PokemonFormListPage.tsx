import {useMemo, useState} from 'react';
import {
    AutoGrid,
    Button,
    EmptyState,
    LabeledControl,
    LinkButton,
    Modal,
    PageContainer,
    PageHeaderBar,
    PageHeaderRow,
    PageHeaderTitle,
    SearchField,
    SegmentedControl,
    SkeletonLoader,
    Text,
} from '@consus/react-ui';
import {faArrowsRotate, faPlus} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {history} from '../shared/history';
import {PokemonForm} from './pokemonForm.interface';
import {usePokemonForms, useRemovePokemonForm, useSyncPokemonForms} from './pokemonForm.hooks';
import {PokemonFormCard} from './components/PokemonFormCard';
import {PokemonFormsSkeleton} from './components/PokemonFormsSkeleton';
import {useIsAdmin} from '../authentication/role/role.hooks';
import {PokemonVariant} from '../collections/collection.interface';
import {displayPokemon} from '../home/pokemon.utils';
import styles from './PokemonFormListPage.module.css';

/**
 * El catálogo de formas de pokémon.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Tiene `<h1>`. El título era un `Text size="xlg"`: se veía grande, pero para
 *   un lector la pantalla no tenía encabezado.
 * · "Agregar forma" es un botón del encabezado. Era una tarjeta fantasma al
 *   FINAL de la grilla, o sea después de scrollear las cientos de formas.
 * · La grilla es responsive. `GridContainer columns={4}` fijaba cuatro columnas
 *   en cualquier ancho: en un teléfono quedaban cuatro tarjetas de 80px.
 * · Normal/shiny es un segmentado en vez de dos botones pintados a mano.
 * · Hay esqueleto de carga y estado vacío. El `SkeletonLoader` recibía un
 *   `<div/>`, así que mientras cargaba la pantalla quedaba en blanco.
 * · Eliminar se confirma en un diálogo, como en el resto de la app.
 */
export const PokemonFormListPage = () => {
    const [pokemonForms, loading] = usePokemonForms();
    const [removePokemonForm, removing] = useRemovePokemonForm();
    const [syncPokemonForms, syncing] = useSyncPokemonForms();
    const [isAdmin] = useIsAdmin();

    const [search, setSearch] = useState('');
    const [variant, setVariant] = useState<PokemonVariant>('normal');
    const [toRemove, setToRemove] = useState<PokemonForm | undefined>(undefined);

    const filtered = useMemo(() => {
        const query = search.trim().toLowerCase();
        if (!query) return pokemonForms as PokemonForm[];
        return (pokemonForms as PokemonForm[]).filter((form) =>
            form.name.toLowerCase().includes(query) ||
            (form.pokemonName ?? '').toLowerCase().includes(query) ||
            String(form.pokemonId) === query);
    }, [pokemonForms, search]);

    const confirmRemove = async () => {
        if (!toRemove) return;
        await removePokemonForm(toRemove._id as string);
        setToRemove(undefined);
    };

    return (
        <PageContainer rhythm={'none'} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'}>
                    <PageHeaderTitle title={'Formas de Pokémon'}
                                     subtitle={loading
                                         ? 'Cargando…'
                                         : `${filtered.length} ${filtered.length === 1 ? 'forma' : 'formas'}`}/>
                    <div className={styles.headerActions}>
                        <SearchField value={search}
                                     onChange={setSearch}
                                     placeholder={'Forma, pokémon o número…'}
                                     width={260}/>
                        {isAdmin && (
                            <>
                                {/* El botón cambiaba su propio texto a "Sincronizando…";
                                    `loading` deja la etiqueta quieta y anuncia el
                                    estado con `aria-busy`. */}
                                <Button variant={'outline'}
                                        intent={'neutral'}
                                        loading={syncing}
                                        onClick={() => syncPokemonForms()}
                                        iconStart={<FontAwesomeIcon icon={faArrowsRotate}/>}>
                                    Sincronizar
                                </Button>
                                <LinkButton to={'/pokemon-forms/nuevo'}
                                            variant={'solid'}
                                            intent={'brand'}
                                            iconStart={<FontAwesomeIcon icon={faPlus}/>}>
                                    Nueva forma
                                </LinkButton>
                            </>
                        )}
                    </div>
                </PageHeaderRow>

                <PageHeaderRow>
                    <LabeledControl label={'Sprites'}>
                        <SegmentedControl label={'Variante de los sprites'}
                                          size={'sm'}
                                          value={variant}
                                          onChange={setVariant}
                                          options={[
                                              {value: 'normal', label: 'Normal'},
                                              {value: 'shiny', label: 'Shiny'},
                                          ]}/>
                    </LabeledControl>
                </PageHeaderRow>
            </PageHeaderBar>

            <div className={styles.body}>
                <SkeletonLoader loading={loading} skeleton={<PokemonFormsSkeleton/>}>
                    {filtered.length === 0 ? (
                        <EmptyState title={search ? 'Ninguna forma coincide' : 'Todavía no hay formas cargadas'}
                                    description={search
                                        ? 'Probá con otro nombre o con el número del pokémon.'
                                        : 'Se pueden traer todas de una con "Sincronizar".'}
                                    variant={search ? 'plain' : 'dashed'}
                                    headingLevel={2}
                                    action={search
                                        ? <Button variant={'outline'} onClick={() => setSearch('')}>Ver todas</Button>
                                        : isAdmin
                                            ? <Button variant={'solid'} intent={'brand'} loading={syncing}
                                                      onClick={() => syncPokemonForms()}>
                                                Sincronizar desde PokeAPI
                                            </Button>
                                            : undefined}/>
                    ) : (
                        <AutoGrid minItemWidth={180} gap={'md'}>
                            {filtered.map((form) => (
                                <PokemonFormCard key={form._id}
                                                 pokemonForm={form}
                                                 variant={variant}
                                                 canManage={isAdmin}
                                                 onEdit={() => history.push(`/pokemon-forms/${form._id}/editar`)}
                                                 onRemove={() => setToRemove(form)}/>
                            ))}
                        </AutoGrid>
                    )}
                </SkeletonLoader>
            </div>

            <Modal open={!!toRemove}
                   onClose={() => setToRemove(undefined)}
                   title={'Eliminar forma'}
                   size={'sm'}
                   footer={
                       <>
                           <Button variant={'ghost'} intent={'neutral'} onClick={() => setToRemove(undefined)}>
                               Cancelar
                           </Button>
                           <Button variant={'solid'} intent={'danger'} loading={removing} onClick={confirmRemove}>
                               Eliminar
                           </Button>
                       </>
                   }>
                <Text size={'sm'}>
                    Se va a eliminar <b>{toRemove ? displayPokemon(toRemove) : ''}</b> del catálogo de formas.
                </Text>
            </Modal>
        </PageContainer>
    );
};
