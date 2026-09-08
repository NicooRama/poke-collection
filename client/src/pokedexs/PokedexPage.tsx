import {useMemo, useState} from 'react';
import {
    AutoGrid,
    Button,
    EmptyState,
    PageContainer,
    PageHeaderBar,
    PageHeaderRow,
    PageHeaderTitle,
    SearchField,
    SkeletonLoader,
} from '@consus/react-ui';
import {PokedexCard} from './components/PokedexCard';
import {PokedexListSkeleton} from './components/PokedexListSkeleton';
import {usePokedexes} from './pokedex.hooks';
import styles from './PokedexPage.module.css';

/**
 * El listado de pokédex.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Tiene encabezado. La pantalla arrancaba directamente en las tarjetas: lo
 *   único que decía dónde estabas era el sidebar.
 * · Se pueden buscar. La grilla es corta y viene entera del servidor, así que el
 *   filtro es local — sin viaje ni debounce.
 * · La grilla aprovecha el ancho. `ListCardsContainer` fijaba las columnas en
 *   `minmax(250px, 300px)` con `justify-content: center`, que en un monitor
 *   ancho dejaba una columna angosta en el medio y el resto vacío.
 * · Hay estado vacío.
 */
export const PokedexPage = () => {
    const [pokedexes, loading] = usePokedexes();
    const [search, setSearch] = useState('');

    const filtered = useMemo(() => {
        const query = search.trim().toLowerCase();
        if (!query) return pokedexes;
        return pokedexes.filter((pokedex) =>
            pokedex.name.toLowerCase().includes(query) ||
            (pokedex.region ?? '').toLowerCase().includes(query));
    }, [pokedexes, search]);

    return (
        <PageContainer rhythm={'none'} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'}>
                    <PageHeaderTitle title={'Pokédex'}
                                     subtitle={loading
                                         ? 'Cargando…'
                                         : `${filtered.length} ${filtered.length === 1 ? 'pokédex' : 'pokédex disponibles'}`}/>
                    <SearchField value={search}
                                 onChange={setSearch}
                                 placeholder={'Buscar por nombre o región…'}
                                 width={260}/>
                </PageHeaderRow>
            </PageHeaderBar>

            <div className={styles.body}>
                <SkeletonLoader loading={loading} skeleton={<PokedexListSkeleton/>}>
                    {filtered.length === 0 ? (
                        <EmptyState title={search ? 'Ninguna pokédex coincide' : 'No hay pokédex'}
                                    description={search ? 'Probá con otro nombre o región.' : undefined}
                                    headingLevel={2}
                                    action={search
                                        ? <Button variant={'outline'} onClick={() => setSearch('')}>Ver todas</Button>
                                        : undefined}/>
                    ) : (
                        <AutoGrid minItemWidth={220} gap={'md'}>
                            {filtered.map((pokedex) => (
                                <PokedexCard key={pokedex.id} pokedex={pokedex}/>
                            ))}
                        </AutoGrid>
                    )}
                </SkeletonLoader>
            </div>
        </PageContainer>
    );
};
