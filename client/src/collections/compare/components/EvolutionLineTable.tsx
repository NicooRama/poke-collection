import {Badge, Dot, Text} from '@consus/react-ui';
import {Link} from 'react-router-dom';
import {Collection, Pokemon, PokemonFromCollection, PokemonVariant} from '../../collection.interface';
import {displayPokemon, statusIntent, statusToDisplay} from '../../../home/pokemon.utils';
import {getPokemonImage} from '../../../pokes/pokemon.utils';
import {variantIconMap} from '../../collection.utils';
import {CellState, cellStateOf} from '../collectionCompare.utils';
import styles from './EvolutionLineTable.module.css';

interface Props {
    line: Pokemon[];
    collections: Collection[];
    collectedByCollection: Map<String, PokemonFromCollection>[];
    variant: PokemonVariant;
    /** Las variantes de cada colección, debajo del estado base. */
    showVariants?: boolean;
}

const Cell = ({state, showVariants}: {state: CellState; showVariants: boolean}) => {
    if (state.kind === 'outside') {
        return <Text size={'xs'} color={'fade'} title={'Esta colección no incluye este pokémon'}>—</Text>;
    }

    if (state.kind === 'unknown') {
        return (
            <Text size={'xs'} color={'fade'} title={'La colección se basa en una pokédex: no sabemos si lo incluye'}>
                Sin datos
            </Text>
        );
    }

    return (
        <div className={styles.cell}>
            <span className={styles.status}>
                {/* El punto lleva el color del estado y el texto lo nombra: el
                    color solo no distingue nada para quien no lo ve (WCAG 1.4.1). */}
                <Dot intent={statusIntent(state.status)}/>
                <Text size={'xs'}>{statusToDisplay(state.status)}</Text>
                {state.quantity > 1 && <Badge intent={'neutral'} variant={'soft'} size={'sm'}>×{state.quantity}</Badge>}
            </span>

            {showVariants && state.variants.length > 0 && (
                <ul className={styles.variants}>
                    {state.variants.map(({variant, status}) => (
                        <li className={styles.variant} key={variant.type}>
                            {/* El icono dice QUÉ variante y el punto en qué estado
                                está: dos señales distintas, ninguna de ellas sólo
                                color. El nombre va al lado para que se pueda leer
                                sin conocer los iconos de memoria. */}
                            <img className={styles.variantIcon}
                                 src={variantIconMap[variant.type as keyof typeof variantIconMap]}
                                 alt={''}/>
                            <Text size={'xxs'} color={'muted'} className={styles.variantName}>{variant.name}</Text>
                            <Dot intent={statusIntent(status)}/>
                            <Text size={'xxs'} color={'muted'}>{statusToDisplay(status)}</Text>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

/**
 * La línea evolutiva contra cada colección: una fila por pokémon, una columna
 * por colección.
 *
 * ─── Por qué una tabla y no tarjetas ─────────────────────────────────────────
 * Lo que se viene a hacer acá es COMPARAR en vertical: "de este pokémon, ¿en
 * cuáles lo tengo?". Una grilla de tarjetas obliga a leer cada una entera para
 * responderlo. Con una tabla, cada columna es una colección y el ojo baja por
 * ella. Los encabezados llevan `scope`, así que un lector también anuncia a qué
 * colección pertenece cada celda.
 *
 * ─── Las variantes ───────────────────────────────────────────────────────────
 * Cada colección define las suyas (oscuro, afortunado, perfecto…), así que van
 * DENTRO de la celda y no como columnas propias: son estados de ese pokémon en
 * esa colección, y dos colecciones comparadas pueden seguir variantes distintas.
 */
export const EvolutionLineTable = ({
                                       line,
                                       collections,
                                       collectedByCollection,
                                       variant,
                                       showVariants = true,
                                   }: Props) => (
    <div className={styles.scroll}>
        <table className={styles.table}>
            <thead>
            <tr>
                <th scope={'col'} className={styles.pokemonHead}>Pokémon</th>
                {collections.map((collection) => (
                    <th scope={'col'} key={collection._id}>
                        <Link className={styles.collectionLink} to={`/colecciones/${collection._id}`}>
                            {collection.name}
                        </Link>
                    </th>
                ))}
            </tr>
            </thead>

            <tbody>
            {line.map((pokemon) => (
                <tr key={`${pokemon.id}-${pokemon.form ?? ''}`}>
                    {/* El flex va en un span de adentro y no en el `th`: un
                        `display: flex` sobre una celda la saca del layout de tabla
                        y deja de estirarse al alto de la fila — su borde inferior
                        quedaba a media altura y la fila se veía cortada. */}
                    <th scope={'row'} className={styles.pokemonCell}>
                        <span className={styles.pokemonInner}>
                            <img className={styles.sprite}
                                 src={getPokemonImage(pokemon, variant)}
                                 alt={''}
                                 loading={'lazy'}/>
                            <span className={styles.pokemonText}>
                                <Text size={'sm'} weight={'semiBold'}>{displayPokemon(pokemon)}</Text>
                                <Text size={'xs'} color={'muted'}>#{pokemon.specieId || pokemon.id}</Text>
                            </span>
                        </span>
                    </th>

                    {collections.map((collection, index) => (
                        <td key={collection._id}>
                            <Cell showVariants={showVariants}
                                  state={cellStateOf(
                                      collection,
                                      collectedByCollection[index] ?? new Map(),
                                      pokemon,
                                      variant)}/>
                        </td>
                    ))}
                </tr>
            ))}
            </tbody>
        </table>
    </div>
);
