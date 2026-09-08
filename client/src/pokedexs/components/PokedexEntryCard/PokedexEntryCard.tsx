import {Card, Text} from '@consus/react-ui';
import {PokemonEntry} from '../../pokedex.interface';
import {formatName, getPokemonImage} from '../../../pokes/pokemon.utils';
import {PokemonImage} from '../../../pokes/components/PokemonImage/PokemonImage';
import {EvolutionCondition} from '../../../collections/collection.interface';
import {EvolutionDetails} from '../EvolutionDetails/EvolutionDetails';
import {cx} from '../../../shared/styles/cx';
import styles from './PokedexEntryCard.module.css';

export interface PokedexEntryCardProps {
    pokemon: PokemonEntry;
    evolutionCondition?: EvolutionCondition;
    variant?: 'normal' | 'shiny';
    className?: string;
    'data-testid'?: string;
}

/**
 * Una entrada de la pokédex.
 *
 * ─── Por qué ya no usa `PokemonCardContainer` ────────────────────────────────
 * Ese contenedor es el de la grilla de una COLECCIÓN: se pinta según el estado
 * de coleccionado, se une por los bordes con las vecinas de la misma línea
 * evolutiva y responde al mouse como algo clickeable. Acá no hay nada de eso —
 * una entrada de pokédex no se marca ni se abre — así que la tarjeta lo recibía
 * todo y después lo deshacía: `background-color: white` a mano (blanco literal,
 * que en tema oscuro dejaba texto claro sobre fondo claro) y un `:hover` que
 * cancelaba el `opacity: 0.5` y el `cursor: pointer` del original.
 *
 * Con una `Card` no hay nada que deshacer, y el fondo lo pone el token.
 *
 * ─── Los dos números ─────────────────────────────────────────────────────────
 * Estaban absolutos en las esquinas superiores, encimados a la imagen y sin
 * decir cuál era cuál. Ahora comparten un renglón propio arriba de todo: a la
 * izquierda la posición EN ESTA pokédex, a la derecha el número nacional, que
 * casi nunca coinciden.
 */
export const PokedexEntryCard = ({
                                     pokemon,
                                     variant = 'normal',
                                     evolutionCondition,
                                     className,
                                     ...props
                                 }: PokedexEntryCardProps) => (
    <Card as={'article'}
          data-testid={'pokedex-entry-card'}
          {...props}
          className={cx(styles.card, className)}>
        <div className={styles.numbers}>
            <Text size={'xs'} weight={'semiBold'}>#{pokemon.entryNumber ?? '—'}</Text>
            <Text size={'xs'} color={'muted'}>Nac. {pokemon.specieId || pokemon.id}</Text>
        </div>

        <PokemonImage src={getPokemonImage(pokemon, variant)} alt={pokemon.name}/>

        <Text className={styles.name} size={'sm'}>{formatName(pokemon.name)}</Text>

        {/* Cómo se llega a este pokémon desde su ancestro. Va al pie para que las
            tarjetas de una fila alineen la imagen y el nombre entre sí. */}
        <div className={styles.evolution}>
            <EvolutionDetails evolutionCondition={evolutionCondition}/>
        </div>
    </Card>
);
