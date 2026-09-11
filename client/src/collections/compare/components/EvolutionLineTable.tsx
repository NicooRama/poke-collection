import {ReactNode} from 'react';
import {Text} from '@consus/react-ui';
import {Link} from 'react-router-dom';
import {Collection, Pokemon, PokemonFromCollection, PokemonVariant} from '../../collection.interface';
import {displayPokemon} from '../../../home/pokemon.utils';
import {getPokemonImage} from '../../../pokes/pokemon.utils';
import {cellStateOf, CollectionMembership} from '../collectionCompare.utils';
import {CompareStatus} from './CompareStatus';
import styles from './EvolutionLineTable.module.css';

interface Props {
    /** Una línea evolutiva por grupo; cada grupo es un `<tbody>`. */
    lines: Pokemon[][];
    collections: Collection[];
    /** Qué abarca cada colección; en el mismo orden que `collections`. */
    memberships: CollectionMembership[];
    collectedByCollection: Map<String, PokemonFromCollection>[];
    variant: PokemonVariant;
    showVariants?: boolean;
    /**
     * El pie de la lista, que además lleva el centinela del scroll infinito. Lo
     * dibuja la vista porque tiene que quedar DENTRO de lo que scrollea, y acá lo
     * que scrollea es el panel de la tabla y no la página.
     */
    footer?: ReactNode;
}

/**
 * La vista de escritorio: una fila por pokémon, una columna por colección.
 *
 * ─── Por qué una tabla ───────────────────────────────────────────────────────
 * Lo que se viene a hacer acá es COMPARAR en vertical: "de este pokémon, ¿en
 * cuáles lo tengo?". Con una tabla, cada columna es una colección y el ojo baja
 * por ella. Los encabezados llevan `scope`, así que un lector también anuncia a
 * qué colección pertenece cada celda.
 *
 * ─── Por qué un `<tbody>` por línea ──────────────────────────────────────────
 * La lista es larga y las líneas evolutivas son la unidad de lectura. Agruparlas
 * en `tbody` separa cada familia con una línea más marcada sin inventar filas de
 * encabezado que no dicen nada nuevo — el primer pokémon de la línea ya la
 * nombra.
 *
 * ─── Las variantes ───────────────────────────────────────────────────────────
 * Cada colección define las suyas, así que van DENTRO de la celda y no como
 * columnas propias: son estados de ese pokémon en esa colección, y dos
 * colecciones comparadas pueden seguir variantes distintas.
 */
export const EvolutionLineTable = ({
                                       lines,
                                       collections,
                                       memberships,
                                       collectedByCollection,
                                       variant,
                                       showVariants = true,
                                       footer,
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

            {lines.map((line) => (
                <tbody key={line[0].evolutionChainId ?? line[0].id}>
                {line.map((pokemon) => (
                    <tr key={`${pokemon.id}-${pokemon.form ?? ''}`}>
                        {/* El flex va en un span de adentro y no en el `th`: un
                            `display: flex` sobre una celda la saca del layout de
                            tabla y deja de estirarse al alto de la fila — su borde
                            inferior quedaba a media altura y la fila se veía
                            cortada. */}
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
                                <CompareStatus showVariants={showVariants}
                                               state={cellStateOf(
                                                   collection,
                                                   memberships[index] ?? {kind: 'pending'},
                                                   collectedByCollection[index] ?? new Map(),
                                                   pokemon,
                                                   variant)}/>
                            </td>
                        ))}
                    </tr>
                ))}
                </tbody>
            ))}
        </table>

        {footer}
    </div>
);
