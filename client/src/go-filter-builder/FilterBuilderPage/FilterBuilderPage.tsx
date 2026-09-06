import {ReactNode, useMemo, useState} from 'react';
import {
    AutoGrid,
    Button,
    Card,
    EmptyState,
    GroupHeader,
    LabeledControl,
    Overline,
    PageContainer,
    PageHeaderBar,
    PageHeaderRow,
    PageHeaderTitle,
    SearchField,
    SegmentedControl,
} from '@consus/react-ui';
import {useTranslation} from 'react-i18next';
import {faBookmark} from '@fortawesome/free-regular-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {cx} from '../../shared/styles/cx';
import {FilterConfigs, FilterSection, toFilterSections} from '../goFilter.interface';
import {buildFilter} from '../goFilter.builders';
import {useConnectors} from '../hooks/useConnectors';
import {useFiltersSelected} from '../hooks/useFiltersSelected';
import {FilterCard, FilterOptions} from '../components/filter.layout';
import {FilterResultBar, FilterTerm} from '../components/FilterResultBar/FilterResultBar';
import {SavedFilters} from '../components/SavedFilters/SavedFilters';
import {useLoggedIn} from '../../authentication/authentication.hooks';
import styles from '../components/filter.module.css';

/**
 * Sin acentos y en minúscula, para que "Año" matchee escribiendo "ano".
 *
 * `NFD` separa la letra de su tilde y el rango `\u0300-\u036f` (los diacríticos
 * combinantes de Unicode) la borra. Va escrito con escapes y no con los signos
 * literales: son caracteres invisibles en el código fuente.
 */
const normalize = (value: string) =>
    value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Un filtro con más de esto no entra en media pantalla: se lleva la fila entera. */
const WIDE_OPTIONS_THRESHOLD = 8;

type Band =
    | {dense: true; sections: FilterSection[]}
    | {dense: false; section: FilterSection};

/**
 * Las secciones agrupadas para dibujar.
 *
 * Las secciones "densas" (sólo interruptores de sí/no: variantes, rareza,
 * tamaño) son tarjetas cortas de dos o tres chips. Apiladas una debajo de otra
 * dejaban cuatro renglones casi vacíos, así que las consecutivas comparten una
 * grilla y se leen como una fila de tarjetitas.
 */
const toBands = (sections: FilterSection[]): Band[] =>
    sections.reduce<Band[]>((bands, section) => {
        const last = bands[bands.length - 1];

        if (section.dense && last?.dense) {
            last.sections.push(section);
            return bands;
        }

        bands.push(section.dense ? {dense: true, sections: [section]} : {dense: false, section});
        return bands;
    }, []);

export interface FilterBuilderPageProps {
    configs: FilterConfigs;
    title: string;
    subtitle: ReactNode;
    'data-testid'?: string;
}

/**
 * El armador de filtros de búsqueda de Pokémon GO.
 *
 * Lo comparten la pantalla de pokémon y la de amigos: son la misma pantalla con
 * otra configuración de filtros. Antes eran dos archivos con el mismo JSX
 * copiado, y cualquier arreglo había que hacerlo dos veces.
 *
 * ─── Lo que cambió respecto de la versión anterior ───────────────────────────
 * · Tiene encabezado. Es la pantalla que ve alguien sin sesión al entrar a la
 *   app, y arrancaba directamente en una lista de dieciocho recuadros sin decir
 *   qué era ni para qué servía.
 * · Los filtros se agrupan en secciones con título en vez de ser una lista
 *   plana. El orden NO cambia: agrupa lo que ya venía consecutivo, porque el
 *   orden es el de la cadena que se genera.
 * · Se pueden buscar por nombre y se puede ver sólo lo que está prendido. Con
 *   dieciocho filtros, encontrar "shiny" era scrollear.
 * · Los diecisiete botones `Y`/`O` que separaban las secciones se fueron a la
 *   barra de resultado, donde queda uno por cada par de filtros que de verdad
 *   están en la cadena.
 *
 * ─── Por qué lo filtrado se oculta y no se desmonta ──────────────────────────
 * El estado de cada filtro vive dentro de su sección. Sacarla del árbol al
 * buscar la remontaría vacía y perdería lo elegido. Ver `.hidden` en el CSS.
 */
export const FilterBuilderPage = ({configs, title, subtitle, ...props}: FilterBuilderPageProps) => {
    const {t} = useTranslation();
    const isLoggedIn = useLoggedIn();

    const filtersConfig = useMemo(() => configs, Object.values(configs).map((config) => config.filter.id));
    const keys = Object.keys(filtersConfig);
    const sections = useMemo(() => toFilterSections(filtersConfig), [filtersConfig]);
    const bands = useMemo(() => toBands(sections), [sections]);

    const {connectors, updateConnector, resetConnectors} = useConnectors(keys.length);
    const {filtersSelected, handleFilterChange, resetFilters} = useFiltersSelected(filtersConfig);

    const [search, setSearch] = useState('');
    const [view, setView] = useState<'all' | 'active'>('all');
    const [savedOpen, setSavedOpen] = useState(false);
    const [savedRefresh, setSavedRefresh] = useState(0);
    /** Un filtro cargado desde los guardados, hasta que se toque un control. */
    const [override, setOverride] = useState<string | undefined>(undefined);
    /** Cambiarlo remonta las secciones, que es lo único que borra su estado interno. */
    const [resetToken, setResetToken] = useState(0);

    const built = buildFilter(filtersConfig, filtersSelected, connectors);
    const filter = override ?? built;

    /* Los tramos que de verdad entran en la cadena, con el mismo criterio que
       usa `buildFilter` para descartar los vacíos. */
    const terms: FilterTerm[] = keys
        .map((key, index) => ({
            key,
            index,
            name: filtersConfig[key].filter.name,
            statement: filtersConfig[key].buildValue(filtersSelected[key]),
        }))
        .filter((term) => term.statement && term.statement !== '&' && term.statement !== ',');

    const activeKeys = new Set(terms.map((term) => term.key));

    const query = normalize(search.trim());
    const matches = (key: string) => {
        if (view === 'active' && !activeKeys.has(key)) return false;
        if (!query) return true;
        return normalize(filtersConfig[key].filter.name).includes(query);
    };

    const visibleCount = keys.filter(matches).length;

    const changeFilter = (key: string) => (selected: any) => {
        setOverride(undefined);
        handleFilterChange(key)(selected);
    };

    const changeConnector = (index: number) => (connector: string) => {
        setOverride(undefined);
        updateConnector(index)(connector);
    };

    const clear = () => {
        resetFilters();
        resetConnectors();
        setOverride(undefined);
        setResetToken((token) => token + 1);
    };

    /** Un filtro dibujado, con su visibilidad ya resuelta. */
    const renderFilter = (key: string) => {
        const {filter: definition, component: Component, componentProps = {}} = filtersConfig[key];
        return (
            <Component key={`${key}-${resetToken}`}
                       title={definition.name}
                       filter={definition}
                       hidden={!matches(key)}
                       onChange={changeFilter(key)}
                       {...componentProps}/>
        );
    };

    const sectionCount = (section: FilterSection) =>
        section.keys.filter((key) => activeKeys.has(key)).length;

    const sectionTitle = (section: FilterSection) => t(`go.filter.sections.${section.id}`);

    const sectionVisible = (section: FilterSection) => section.keys.some(matches);

    return (
        /* `className` va DESPUÉS del spread: es la que reparte el alto para que la
           barra de resultado quede apoyada en el pie. Ver `.page` en el CSS. */
        <PageContainer rhythm={'none'} {...props} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'}>
                    {/* Sin `eyebrow`: decía "Pokémon GO", que es exactamente lo que
                        ya dice el shell — el grupo del sidebar en escritorio y la
                        barra superior en mobile, donde quedaba escrito dos veces
                        una arriba de la otra. */}
                    <PageHeaderTitle title={title} subtitle={subtitle}/>
                    {/* Sólo con sesión hay algo que poner acá. Un contenedor vacío
                        deja un renglón en blanco entre el título y la búsqueda. */}
                    {isLoggedIn && (
                        <div className={styles.headerActions}>
                            <Button variant={'outline'}
                                    onClick={() => setSavedOpen(true)}
                                    iconStart={<FontAwesomeIcon icon={faBookmark}/>}>
                                {t('go.filter.page.saved.title')}
                            </Button>
                        </div>
                    )}
                </PageHeaderRow>

                <PageHeaderRow>
                    <SearchField value={search}
                                 onChange={setSearch}
                                 placeholder={t('go.filter.page.search')}
                                 width={260}/>
                    {/* "Limpiar" viaja con el selector de vista y no con el título:
                        los dos hablan del estado de los filtros, y en mobile un
                        botón solo se llevaba un renglón entero de una pantalla
                        donde el encabezado ya ocupaba el primer tercio. */}
                    <div className={styles.headerActions}>
                        <LabeledControl label={t('go.filter.page.view.label')}>
                            <SegmentedControl label={t('go.filter.page.view.label')}
                                              size={'sm'}
                                              value={view}
                                              onChange={setView}
                                              options={[
                                                  {value: 'all', label: t('go.filter.page.view.all')},
                                                  {
                                                      value: 'active',
                                                      label: `${t('go.filter.page.view.active')}${terms.length ? ` (${terms.length})` : ''}`,
                                                  },
                                              ]}/>
                        </LabeledControl>
                        <Button variant={'ghost'}
                                intent={'neutral'}
                                size={'sm'}
                                onClick={clear}
                                disabled={terms.length === 0 && !override}>
                            {t('go.filter.page.clear')}
                        </Button>
                    </div>
                </PageHeaderRow>
            </PageHeaderBar>

            <div className={styles.body}>
                {visibleCount === 0 && (
                    <EmptyState title={t('go.filter.page.empty.title')}
                                description={view === 'active'
                                    ? t('go.filter.page.empty.active')
                                    : t('go.filter.page.empty.search')}
                                headingLevel={2}
                                action={
                                    <Button variant={'outline'} onClick={() => {
                                        setSearch('');
                                        setView('all');
                                    }}>
                                        {t('go.filter.page.empty.action')}
                                    </Button>
                                }/>
                )}

                {bands.map((band, index) => band.dense ? (
                    <AutoGrid key={`dense-${index}`} minItemWidth={260} gap={'md'}>
                        {band.sections.map((section) => (
                            <Card key={section.id}
                                  as={'section'}
                                  hidden={!sectionVisible(section)}
                                  className={!sectionVisible(section) ? styles.hidden : undefined}>
                                <div className={styles.filterCardHeader}>
                                    <Overline tag={'h2'}>{sectionTitle(section)}</Overline>
                                </div>
                                <FilterOptions label={sectionTitle(section)}>
                                    {section.keys.map(renderFilter)}
                                </FilterOptions>
                            </Card>
                        ))}
                    </AutoGrid>
                ) : (
                    <section key={band.section.id}
                             hidden={!sectionVisible(band.section)}
                             className={!sectionVisible(band.section) ? styles.hidden : undefined}>
                        <GroupHeader title={sectionTitle(band.section)}
                                     headingLevel={2}
                                     count={sectionCount(band.section)
                                         ? t('go.filter.page.sectionCount', {count: sectionCount(band.section)})
                                         : undefined}/>
                        {/* `align-items: start`: sin esto las tarjetas de una fila
                            se estiran hasta la más alta, y una de cinco chips al
                            lado de una de tres deslizadores queda medio vacía. */}
                        <AutoGrid minItemWidth={420} gap={'md'} className={styles.sectionGrid}>
                            {band.section.keys.map((key) => {
                                /* Un filtro con muchas opciones (los dieciocho tipos)
                                   se lleva la fila entera: apretado en media pantalla
                                   sus chips caen en seis renglones. */
                                const wide = (filtersConfig[key].filter.options?.length ?? 0) > WIDE_OPTIONS_THRESHOLD;
                                return (
                                    <div key={key}
                                         hidden={!matches(key)}
                                         className={cx(styles.gridItem, wide && styles.wide, !matches(key) && styles.hidden)}>
                                        {renderFilter(key)}
                                    </div>
                                );
                            })}
                        </AutoGrid>
                    </section>
                ))}
            </div>

            <FilterResultBar filter={filter}
                             terms={terms}
                             connectors={connectors}
                             onConnectorChange={changeConnector}
                             onSaved={() => setSavedRefresh((value) => value + 1)}/>

            <SavedFilters isOpen={savedOpen}
                          onClose={() => setSavedOpen(false)}
                          refreshTrigger={savedRefresh}
                          onUse={setOverride}/>
        </PageContainer>
    );
};
