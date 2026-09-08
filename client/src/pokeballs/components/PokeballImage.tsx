import {CSSProperties} from 'react';
import {Pokeball} from '../pokeball.interface';
import {cx} from '../../shared/styles/cx';
import styles from './PokeballImage.module.css';

interface Props {
    pokeball: Pokeball;
    onClick?: () => void;
    active?: boolean;
    order?: number;
    /** Lado de la imagen en px. Por defecto 30, que es lo que medía siempre. */
    size?: number;
    className?: string;
}

/*
 * El tamaño llega como custom property y no como clase: los call-sites piden
 * medidas distintas (28 en la fila del catálogo, 64 en el detalle, 30 en la
 * grilla de pokeballs por pokémon) y no hay un conjunto cerrado de valores.
 */
const sizeVar = (size: number): CSSProperties => ({['--pokeball-size' as string]: `${size}px`});

export const PokeballImage = ({pokeball, onClick, active, order, size = 30, className, ...props}: Props) => (
    <div className={styles.container} style={sizeVar(size)}>
        <img data-active={active || undefined}
             data-clickable={onClick ? true : undefined}
             src={pokeball.image}
             alt={pokeball.name}
             {...props}
             className={cx(styles.img, className)}
             onClick={onClick}/>
        {active && order && <div className={styles.order}>{order}</div>}
    </div>
);
