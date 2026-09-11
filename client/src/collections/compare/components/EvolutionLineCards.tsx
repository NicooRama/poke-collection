import {ReactNode} from 'react';
import {Card, Heading, Overline, Text} from '@consus/react-ui';
import {Collection, Pokemon, PokemonFromCollection, PokemonVariant} from '../../collection.interface';
import {displayPokemon} from '../../../home/pokemon.utils';
import {getPokemonImage} from '../../../pokes/pokemon.utils';
import {cellStateOf, CollectionMembership} from '../collectionCompare.utils';
import {CompareStatus} from './CompareStatus';
import styles from './EvolutionLineCards.module.css';

interface Props {
    lines: Pokemon[][];
    collections: Collection[];
    /** Qué abarca cada colección; en el mismo orden que `collections`. */
    memberships: CollectionMembership[];
    collectedByCollection: Map<String, PokemonFromCollection>[];
    variant: PokemonVariant;
    showVariants?: boolean;
    /** El pie de la lista, con el centinela del scroll infinito. */
    footer?: ReactNode;
}

/**
 * La vista de mobile: una tarjeta por pokémon, con un bloque por colección.
 *
 * ─── Por qué no la misma tabla ───────────────────────────────────────────────
 * Una tabla de comparación necesita ver las columnas juntas para que comparar
 * sirva de algo. En un teléfono no entran: había que scrollear en horizontal de
 * a una columna por vez, que es exactamente lo contrario de comparar. Dado el
 * cambio de forma, cada pokémon pasa a ser una tarjeta y las colecciones se
 * apilan adentro, rotuladas.
 *
 * Se elige en JS y no con `display: none` a propósito: renderizar las dos formas
 * duplicaría cientos de filas en el DOM y dejaría las dos en el árbol de
 * accesibilidad.
 */
export const EvolutionLineCards = ({
                                       lines,
                                       collections,
                                       memberships,
                                       collectedByCollection,
                                       variant,
                                       showVariants = true,
                                       footer,
                                   }: Props) => (
    <div className={styles.lines}>
        {lines.map((line) => (
            <section className={styles.line} key={line[0].evolutionChainId ?? line[0].id}>
                {line.map((pokemon) => (
                    <Card as={'article'} key={`${pokemon.id}-${pokemon.form ?? ''}`} className={styles.card}>
                        <div className={styles.head}>
                            <img className={styles.sprite}
                                 src={getPokemonImage(pokemon, variant)}
                                 alt={''}
                                 loading={'lazy'}/>
                            <div className={styles.headText}>
                                <Heading level={3} size={'sm'}>{displayPokemon(pokemon)}</Heading>
                                <Text size={'xs'} color={'muted'}>#{pokemon.specieId || pokemon.id}</Text>
                            </div>
                        </div>

                        <dl className={styles.collections}>
                            {collections.map((collection, index) => (
                                <div className={styles.collection} key={collection._id}>
                                    {/* El rótulo de la colección reemplaza al
                                        encabezado de columna que había en la tabla:
                                        sin él, los estados apilados no dicen a cuál
                                        pertenece cada uno. */}
                                    <dt><Overline>{collection.name}</Overline></dt>
                                    <dd className={styles.value}>
                                        <CompareStatus showVariants={showVariants}
                                                       state={cellStateOf(
                                                           collection,
                                                           memberships[index] ?? {kind: 'pending'},
                                                           collectedByCollection[index] ?? new Map(),
                                                           pokemon,
                                                           variant)}/>
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </Card>
                ))}
            </section>
        ))}

        {footer}
    </div>
);
