import {typeLabel} from '../pokemonOverview.utils';
import styles from './TypeChip.module.css';

/**
 * El tipo de un pokémon, con su color de siempre.
 *
 * Es de los pocos lugares donde el color no sale de los tokens del sistema: los
 * colores de tipo son parte de cómo se lee Pokémon —fuego naranja, agua azul— y
 * un badge neutro obligaba a leer la palabra para saber qué era.
 */
export const TypeChip = ({type}: {type: string}) => (
    <span className={styles.chip} data-type={type}>{typeLabel(type)}</span>
);
