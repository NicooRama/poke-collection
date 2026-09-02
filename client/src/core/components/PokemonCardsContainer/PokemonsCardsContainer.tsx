import {ComponentPropsWithoutRef} from 'react';
import {cx} from '../../../shared/styles/cx';
import styles from './PokemonsCardsContainer.module.css';

export const PokemonCardsContainer = ({className, ...props}: ComponentPropsWithoutRef<'div'>) => (
    <div {...props} className={cx(styles.pokemonCardsContainer, className)}/>
);