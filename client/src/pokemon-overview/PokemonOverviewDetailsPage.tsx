import {ReactNode} from 'react';
import {useParams} from 'react-router-dom';
import {
    Badge,
    Card,
    EmptyState,
    Heading,
    LinkButton,
    Overline,
    PageContainer,
    PageHeaderBar,
    PageHeaderRow,
    PageHeaderTitle,
    SkeletonCard,
    SkeletonLoader,
    Stat,
    Text,
} from '@consus/react-ui';
import {faArrowLeft} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {Pokemon, PokemonVariant} from '../collections/collection.interface';
import {useLoggedIn} from '../authentication/authentication.hooks';
import {displayPokemon} from '../home/pokemon.utils';
import {formatName} from '../pokes/pokemon.utils';
import {PokemonImage} from '../pokes/components/PokemonImage/PokemonImage';
import {PokemonPokeballsList} from '../pokemon-pokeballs/components/PokemonPokeballsList';
import {useQueryParams} from '../core/router.hooks';
import {usePokemonCollectionsStatus, usePokemonEvolutionTree, usePokemonOverview} from './pokemonOverview.hooks';
import {PokemonOverview} from './pokemonOverview.interface';
import {
    display,
    formatGenderRate,
    formatHeight,
    formatWeight,
    growthRateLabel,
} from './pokemonOverview.utils';
import {TypeChip} from './components/TypeChip';
import {PokemonStats} from './components/PokemonStats';
import {PokemonMoves} from './components/PokemonMoves';
import {EvolutionTree} from './components/EvolutionTree';
import {CollectionStatusCard} from './components/CollectionStatusCard';
import styles from './PokemonOverviewDetailsPage.module.css';

const VARIANTS: {value: PokemonVariant; label: string}[] = [
    {value: 'normal', label: 'Normal'},
    {value: 'shiny', label: 'Shiny'},
];

/**
 * `PokemonPokeballsList` sólo mira `id` para encontrar la asociación, pero está
 * tipado contra el `Pokemon` de las grillas. Se arma uno con lo que el detalle
 * ya tiene, en vez de castear.
 */
const asGridPokemon = (overview: PokemonOverview): Pokemon => ({
    id: overview.id,
    number: overview.id,
    name: overview.name,
    specieId: overview.species?.id ?? overview.id,
    evolutionChainId: overview.species?.evolutionChainId ?? 0,
    generation: overview.species?.generation ?? 0,
    image: overview.image,
    hasFemaleVariant: overview.hasFemaleVariant,
    region: overview.region ?? 'original',
    gender: 'male',
    forms: overview.forms,
    position: 'unique',
    status: '',
});

/** Un dato de la ficha: rótulo arriba, valor abajo. */
const Fact = ({label, children}: {label: string; children: ReactNode}) => (
    <div className={styles.fact}>
        <Text size={'xxs'} color={'muted'} uppercase={true}>{label}</Text>
        <Text size={'sm'}>{children}</Text>
    </div>
);

const DetailSkeleton = () => (
    <div className={styles.layout}>
        <div className={styles.main}>
            <SkeletonCard/>
            <SkeletonCard/>
        </div>
        <div className={styles.side}>
            <SkeletonCard/>
        </div>
    </div>
);

/**
 * El detalle de un pokémon: todo lo que dice la PokeAPI, qué pokeballs le van y
 * cómo viene en cada una de tus colecciones.
 *
 * ─── Cómo está repartido ─────────────────────────────────────────────────────
 * A la izquierda la ficha, que es igual para todo el mundo. A la derecha lo que
 * depende de vos —pokeballs y colecciones—, que es lo que se viene a mirar:
 * queda arriba en mobile, donde la columna se apila.
 *
 * La pantalla es pública. Sin sesión, la parte de colecciones invita a entrar
 * en vez de pedir datos que van a volver con un 401.
 */
export const PokemonOverviewDetailsPage = () => {
    const {id = ''} = useParams<{id: string}>();
    const {variant: variantParam} = useQueryParams();
    const heroVariant: PokemonVariant = variantParam === 'shiny' ? 'shiny' : 'normal';

    const isLoggedIn = useLoggedIn();
    const [overview, loading, isError] = usePokemonOverview(id);
    const [collections, loadingCollections] = usePokemonCollectionsStatus(id);
    const [evolutionTree] = usePokemonEvolutionTree(id);

    const applying = collections.filter((collection) => collection.applies);
    const notApplying = collections.filter((collection) => !collection.applies);

    const species = overview?.species;
    const title = overview ? displayPokemon(overview) : 'Pokémon';

    return (
        <PageContainer rhythm={'none'} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'}>
                    <PageHeaderTitle title={title}
                                     subtitle={overview
                                         ? [`#${overview.id}`, species?.genus].filter(Boolean).join(' · ')
                                         : 'Cargando…'}/>
                    <LinkButton to={'/pokemon-overview'}
                                variant={'ghost'}
                                intent={'neutral'}
                                iconStart={<FontAwesomeIcon icon={faArrowLeft}/>}>
                        Todos los pokémon
                    </LinkButton>
                </PageHeaderRow>
            </PageHeaderBar>

            <div className={styles.body}>
                {isError ? (
                    <EmptyState title={'No encontramos este pokémon'}
                                description={'Puede que el número no exista o que la PokeAPI no esté respondiendo.'}
                                headingLevel={2}
                                action={<LinkButton to={'/pokemon-overview'} variant={'outline'}>Volver al listado</LinkButton>}/>
                ) : (
                    <SkeletonLoader loading={loading || !overview} skeleton={<DetailSkeleton/>}>
                        {overview && (
                            <div className={styles.layout}>
                                <div className={styles.main}>
                                    {/* ─── Ficha ─────────────────────────────────── */}
                                    <Card as={'section'} className={styles.hero}>
                                        <div className={styles.artworks}>
                                            {VARIANTS.map(({value, label}) => (
                                                <figure className={styles.artwork}
                                                        key={value}
                                                        data-active={value === heroVariant || undefined}>
                                                    <PokemonImage src={overview.image?.[value]} alt={`${title} ${label.toLowerCase()}`} size={112}/>
                                                    <figcaption><Text size={'xs'} color={'muted'}>{label}</Text></figcaption>
                                                </figure>
                                            ))}
                                        </div>

                                        <div className={styles.heroInfo}>
                                            <div className={styles.types}>
                                                {overview.types.map((type) => <TypeChip key={type} type={type}/>)}
                                                {species?.isLegendary && <Badge intent={'warning'} variant={'soft'} size={'sm'}>Legendario</Badge>}
                                                {species?.isMythical && <Badge intent={'info'} variant={'soft'} size={'sm'}>Singular</Badge>}
                                                {species?.isBaby && <Badge intent={'neutral'} variant={'soft'} size={'sm'}>Bebé</Badge>}
                                            </div>

                                            {species?.flavorText && <Text size={'sm'} pretty={true}>{species.flavorText}</Text>}

                                            <div className={styles.stats}>
                                                <Stat size={'sm'} label={'Altura'} value={formatHeight(overview.height)}/>
                                                <Stat size={'sm'} label={'Peso'} value={formatWeight(overview.weight)}/>
                                                <Stat size={'sm'} label={'Generación'} value={species?.generation ?? '—'}/>
                                                {overview.baseExperience !== null && (
                                                    <Stat size={'sm'} label={'Exp. base'} value={overview.baseExperience}/>
                                                )}
                                            </div>

                                            {overview.cry && (
                                                /* El grito es un .ogg; los navegadores que no lo
                                                   reproducen muestran el control deshabilitado. */
                                                <audio className={styles.cry} controls={true} preload={'none'} src={overview.cry}>
                                                    Tu navegador no puede reproducir el grito.
                                                </audio>
                                            )}
                                        </div>
                                    </Card>

                                    {/* Un pokémon que no evoluciona ni viene de nada no tiene
                                        cadena: la sección no se dibuja en vez de mostrarlo solo. */}
                                    {evolutionTree && (evolutionTree.root.evolvesTo.length > 0 || evolutionTree.root.specieId !== overview.species?.id) && (
                                        <Card as={'section'} className={styles.section}>
                                            <Heading level={2} size={'sm'}>Árbol evolutivo</Heading>
                                            <EvolutionTree tree={evolutionTree} currentSpecieId={overview.species?.id ?? overview.id} variant={heroVariant}/>
                                        </Card>
                                    )}

                                    <Card as={'section'} className={styles.section}>
                                        <Heading level={2} size={'sm'}>Estadísticas base</Heading>
                                        <PokemonStats stats={overview.stats}/>
                                    </Card>

                                    <Card as={'section'} className={styles.section}>
                                        <Heading level={2} size={'sm'}>Habilidades</Heading>
                                        <ul className={styles.abilities}>
                                            {overview.abilities.map((ability) => (
                                                <li key={ability.name}>
                                                    <Text size={'sm'}>{formatName(ability.name)}</Text>
                                                    {ability.isHidden && <Badge intent={'neutral'} variant={'soft'} size={'sm'}>Oculta</Badge>}
                                                </li>
                                            ))}
                                        </ul>
                                    </Card>

                                    {species && (
                                        <Card as={'section'} className={styles.section}>
                                            <Heading level={2} size={'sm'}>Crianza y captura</Heading>
                                            <div className={styles.facts}>
                                                <Fact label={'Ratio de captura'}>{species.captureRate} / 255</Fact>
                                                <Fact label={'Felicidad base'}>{species.baseHappiness ?? '—'}</Fact>
                                                <Fact label={'Crecimiento'}>{growthRateLabel(species.growthRate)}</Fact>
                                                <Fact label={'Género'}>{formatGenderRate(species.genderRate)}</Fact>
                                                <Fact label={'Grupos huevo'}>
                                                    {species.eggGroups.length ? species.eggGroups.map(display).join(', ') : '—'}
                                                </Fact>
                                                <Fact label={'Ciclos de eclosión'}>{species.hatchCounter ?? '—'}</Fact>
                                                <Fact label={'Hábitat'}>{display(species.habitat)}</Fact>
                                                <Fact label={'Color'}>{display(species.color)}</Fact>
                                                <Fact label={'Forma'}>{display(species.shape)}</Fact>
                                                <Fact label={'Evoluciona de'}>
                                                    {species.evolvesFrom ? displayPokemon({name: species.evolvesFrom}) : '—'}
                                                </Fact>
                                                {overview.heldItems.length > 0 && (
                                                    <Fact label={'Objetos que puede llevar'}>
                                                        {overview.heldItems.map(display).join(', ')}
                                                    </Fact>
                                                )}
                                            </div>
                                        </Card>
                                    )}

                                    {species && species.pokedexNumbers.length > 0 && (
                                        <Card as={'section'} className={styles.section}>
                                            <Heading level={2} size={'sm'}>Número en cada pokédex</Heading>
                                            <ul className={styles.pokedexes}>
                                                {species.pokedexNumbers.map((entry) => (
                                                    <li key={entry.pokedex}>
                                                        <Text size={'xs'} color={'muted'}>{display(entry.pokedex)}</Text>
                                                        <Text size={'sm'} weight={'semiBold'}>#{entry.entryNumber}</Text>
                                                    </li>
                                                ))}
                                            </ul>
                                        </Card>
                                    )}

                                    {species && species.varieties.length > 1 && (
                                        <Card as={'section'} className={styles.section}>
                                            <Heading level={2} size={'sm'}>Variedades</Heading>
                                            <div className={styles.varieties}>
                                                {species.varieties.map((variety) => (
                                                    variety.id && variety.id !== overview.id ? (
                                                        <LinkButton key={variety.name}
                                                                    to={`/pokemon-overview/${variety.id}`}
                                                                    variant={'outline'}
                                                                    size={'sm'}>
                                                            {displayPokemon({name: variety.name})}
                                                        </LinkButton>
                                                    ) : (
                                                        <Badge key={variety.name} intent={'brand'} variant={'soft'} size={'md'}>
                                                            {displayPokemon({name: variety.name})}
                                                        </Badge>
                                                    )
                                                ))}
                                            </div>
                                        </Card>
                                    )}

                                    <Card as={'section'} className={styles.section}>
                                        <Heading level={2} size={'sm'}>Sprites</Heading>
                                        <div className={styles.sprites}>
                                            {/* Los de juego son pixel art y se agrandan sin suavizar;
                                                los de HOME y Showdown son renders y se dejan suaves. */}
                                            {([
                                                ['Frente', overview.sprites.front, true],
                                                ['Frente shiny', overview.sprites.frontShiny, true],
                                                ['Espalda', overview.sprites.back, true],
                                                ['Espalda shiny', overview.sprites.backShiny, true],
                                                ['Hembra', overview.sprites.frontFemale, true],
                                                ['HOME', overview.sprites.home, false],
                                                ['HOME shiny', overview.sprites.homeShiny, false],
                                                ['Showdown', overview.sprites.showdown, false],
                                            ] as [string, string | null, boolean][])
                                                .filter(([, src]) => !!src)
                                                .map(([label, src, pixelArt]) => (
                                                    <figure className={styles.sprite} key={label} data-pixel-art={pixelArt || undefined}>
                                                        <img src={src as string} alt={`${title}, ${label.toLowerCase()}`} loading={'lazy'}/>
                                                        <figcaption><Text size={'xxs'} color={'muted'}>{label}</Text></figcaption>
                                                    </figure>
                                                ))}
                                        </div>
                                    </Card>

                                    <Card as={'section'} className={styles.section}>
                                        <Heading level={2} size={'sm'}>Movimientos ({overview.moves.length})</Heading>
                                        <PokemonMoves moves={overview.moves}/>
                                    </Card>
                                </div>

                                <aside className={styles.side}>
                                    {/* ─── Lo tuyo ───────────────────────────────── */}
                                    <Card as={'section'} className={styles.section}>
                                        <Heading level={2} size={'sm'}>Mejores pokeballs</Heading>
                                        {VARIANTS.map(({value, label}) => (
                                            <div className={styles.pokeballRow} key={value}>
                                                <Overline>{label}</Overline>
                                                <PokemonPokeballsList pokemon={asGridPokemon(overview)} variant={value} withBorder={false}/>
                                            </div>
                                        ))}
                                    </Card>

                                    <section className={styles.collections}>
                                        <Heading level={2} size={'sm'}>En tus colecciones</Heading>
                                        {!isLoggedIn ? (
                                            <EmptyState title={'Ingresá para ver tus colecciones'}
                                                        description={'Acá vas a ver cómo viene este pokémon en cada una, en normal, en shiny y en cada variante.'}
                                                        variant={'dashed'}
                                                        headingLevel={3}
                                                        action={<LinkButton to={'/ingresar'} variant={'solid'} intent={'brand'}>Ingresar</LinkButton>}/>
                                        ) : (
                                            <SkeletonLoader loading={loadingCollections} skeleton={<SkeletonCard/>}>
                                                {applying.length === 0 ? (
                                                    <EmptyState title={collections.length === 0 ? 'Todavía no tenés colecciones' : 'No entra en ninguna de tus colecciones'}
                                                                description={collections.length === 0
                                                                    ? 'Creá una y vas a ver acá cómo viene este pokémon.'
                                                                    : 'Ninguna cubre su generación, su pokédex o su lista de GO.'}
                                                                variant={'dashed'}
                                                                headingLevel={3}
                                                                action={collections.length === 0
                                                                    ? <LinkButton to={'/colecciones/nueva'} variant={'solid'} intent={'brand'}>Nueva colección</LinkButton>
                                                                    : undefined}/>
                                                ) : (
                                                    applying.map((collection) => (
                                                        <CollectionStatusCard key={collection.collectionId} collection={collection}/>
                                                    ))
                                                )}

                                                {/* Las que no aplican se nombran, no se detallan: una tabla
                                                    de "faltante" en una colección donde nunca va a poder
                                                    marcarse es ruido. */}
                                                {notApplying.length > 0 && (
                                                    <Text size={'xs'} color={'muted'}>
                                                        No entra en: {notApplying.map((collection) => collection.name).join(', ')}.
                                                    </Text>
                                                )}
                                            </SkeletonLoader>
                                        )}
                                    </section>
                                </aside>
                            </div>
                        )}
                    </SkeletonLoader>
                )}
            </div>
        </PageContainer>
    );
};
