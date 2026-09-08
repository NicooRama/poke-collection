import {useMemo, useState} from 'react';
import {useParams} from 'react-router-dom';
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
    SegmentedControl,
    SkeletonLoader,
} from '@consus/react-ui';
import {faCopy} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {StrUtils} from '@consus/js-utils';
import {useEvolutionConditions, useSelectedPokedex} from './pokedex.hooks';
import {PokedexEntryCard} from './components/PokedexEntryCard/PokedexEntryCard';
import {PokedexEntriesSkeleton} from './components/PokedexEntriesSkeleton';
import {PokemonEntry} from './pokedex.interface';
import {NotifierService} from '../shared/notifier.service';
import styles from './PokedexDetailsPage.module.css';

type Variant = 'normal' | 'shiny';

/** Los nombres vienen de la PokeAPI: `letsgo-kanto`, `isle-of-armor`. */
const display = (name: string) => StrUtils.firstCapitalize(name.replace(/-/g, ' '));

/**
 * El detalle de una pokédex: la grilla de entradas.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · El nombre de la pokédex es el `<h1>`. Era un `Text` en semibold que decía
 *   "kanto Pokedex (151)", en minúscula y sin encabezado.
 * · Normal/shiny es un segmentado. Era un `Switch` cuya etiqueta mostraba el
 *   estado ACTUAL: decía "Normal" mientras se veían los sprites normales, así que
 *   para saber qué había del otro lado había que tocarlo.
 * · El filtrado es un `useMemo` y no dos efectos. El que reaccionaba a `search`
 *   no dependía de `pokedex.entries`, y el otro existía sólo para compensar: si
 *   la pokédex llegaba con una búsqueda ya escrita, la lista se mostraba entera.
 * · Hay estado vacío para una búsqueda sin coincidencias.
 * · La grilla se arma con `AutoGrid` en vez de un `Pokemons` declarado en el
 *   medio de este archivo.
 */
export const PokedexDetailsPage = () => {
    const {id = ''} = useParams<{id: string}>();
    const [pokedex, loading] = useSelectedPokedex(id);
    const [evolutionConditions] = useEvolutionConditions(id);

    const [search, setSearch] = useState('');
    const [variant, setVariant] = useState<Variant>('normal');

    const entries: PokemonEntry[] = pokedex?.entries || [];

    /*
     * La búsqueda trae la CADENA EVOLUTIVA entera del que coincide, no sólo al que
     * coincide: buscar "charizard" sin ver de dónde sale no dice nada.
     */
    const filtered = useMemo(() => {
        const query = search.trim().toLowerCase();
        if (!query) return entries;

        const matches = entries.filter((entry) => entry.name.toLowerCase().includes(query));
        const chainIds = new Set(matches.map((entry) => entry.evolutionChainId));
        const names = new Set(matches.map((entry) => entry.name));

        return entries.filter((entry) => chainIds.has(entry.evolutionChainId) || names.has(entry.name));
    }, [entries, search]);

    const onCopyPokemons = () => {
        /* El separador es `|`: es el que entiende el filtro por nombre del resto
           de la app, así que lo copiado se pega tal cual en un buscador. */
        navigator.clipboard.writeText(filtered.map((pokemon) => pokemon.name).join('|'));
        NotifierService.showSuccess('Pokemones copiados al portapapeles');
    };

    return (
        <PageContainer rhythm={'none'} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'}>
                    <PageHeaderTitle title={pokedex ? display(pokedex.name) : 'Pokédex'}
                                     subtitle={loading
                                         ? 'Cargando…'
                                         : `${filtered.length} de ${entries.length} entradas`}/>
                    <SearchField value={search}
                                 onChange={setSearch}
                                 placeholder={'Buscar por nombre…'}
                                 width={260}/>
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

                    <Button variant={'outline'}
                            size={'sm'}
                            onClick={onCopyPokemons}
                            disabled={filtered.length === 0}
                            iconStart={<FontAwesomeIcon icon={faCopy}/>}>
                        Copiar nombres
                    </Button>
                </PageHeaderRow>
            </PageHeaderBar>

            <div className={styles.body}>
                <SkeletonLoader loading={loading} skeleton={<PokedexEntriesSkeleton/>}>
                    {filtered.length === 0 ? (
                        <EmptyState title={search ? 'Ningún pokémon coincide' : 'Esta pokédex no tiene entradas'}
                                    description={search ? 'Probá con otro nombre.' : undefined}
                                    variant={search ? 'plain' : 'dashed'}
                                    headingLevel={2}
                                    action={search
                                        ? <Button variant={'outline'} onClick={() => setSearch('')}>Ver todas</Button>
                                        : undefined}/>
                    ) : (
                        <AutoGrid minItemWidth={132} gap={'md'}>
                            {filtered.map((pokemon) => (
                                <PokedexEntryCard key={pokemon.name}
                                                  pokemon={pokemon}
                                                  variant={variant}
                                                  evolutionCondition={evolutionConditions?.get(pokemon.id)}/>
                            ))}
                        </AutoGrid>
                    )}
                </SkeletonLoader>
            </div>
        </PageContainer>
    );
};
