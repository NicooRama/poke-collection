import {ComponentPropsWithoutRef} from 'react';
import {cx} from '../../../shared/styles/cx';
import styles from './PokemonsGrid.module.css';

export interface PokemonsGridProps extends ComponentPropsWithoutRef<'div'> {
    /** `large` es la vista amplia, con tarjeta en vez de miniatura. */
    type?: 'compact' | 'large';
}

export const Pokemons = ({type, className, ...props}: PokemonsGridProps) => (
    <div {...props} className={cx(styles.pokemons, type === 'large' && styles.pokemonsLarge, className)}/>
);
