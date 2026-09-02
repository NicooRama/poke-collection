import {ComponentPropsWithoutRef} from 'react';
import {cx} from '../../shared/styles/cx';
import styles from './SelectGenerationPage.layout.module.css';

export const CardsContainer = ({className, ...props}: ComponentPropsWithoutRef<'div'>) => (
    <div {...props} className={cx(styles.cardsContainer, className)}/>
);export const Content = ({className, ...props}: ComponentPropsWithoutRef<'div'>) => (
    <div {...props} className={cx(styles.content, className)}/>
);