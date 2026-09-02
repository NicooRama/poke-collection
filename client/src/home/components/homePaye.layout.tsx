import {ComponentPropsWithoutRef} from 'react';
import {cx} from '../../shared/styles/cx';
import styles from './homePage.module.css';

/*
 * Los bloques de layout de /pokes. Antes eran styled-components; ahora son
 * componentes finos sobre un CSS Module, para que los consumidores sigan
 * escribiendo `<Toolbar>` y no `<div className={...}>`.
 */
type DivProps = ComponentPropsWithoutRef<'div'>;

const div = (base: string) => ({className, ...props}: DivProps) => (
    <div {...props} className={cx(base, className)}/>
);

export const Content = div(styles.content);
export const LeftColumn = div(styles.leftColumn);
export const VariantsContainer = div(styles.variantsContainer);
export const SearchContainer = div(styles.searchContainer);
export const PageContent = div(styles.pageContent);
export const Toolbar = div(styles.toolbar);
export const GroupGrid = div(styles.groupGrid);

export const Pokemons = ({type, className, ...props}: DivProps & {type?: 'compact' | 'large'}) => (
    <div {...props} className={cx(styles.pokemons, type === 'large' && styles.pokemonsLarge, className)}/>
);
