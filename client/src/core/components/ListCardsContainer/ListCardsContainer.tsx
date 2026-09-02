import {ComponentPropsWithoutRef} from 'react';
import {cx} from '../../../shared/styles/cx';
import styles from './ListCardsContainer.module.css';

export const ListCardsContainer = ({className, ...props}: ComponentPropsWithoutRef<'div'>) => (
    <div {...props} className={cx(styles.listCardsContainer, className)}/>
);