import {ComponentProps, ComponentPropsWithoutRef} from 'react';
import {FormSelect} from "@consus/react-forms";
import {cx} from '../../../../shared/styles/cx';
import styles from './MonthEventForm.layout.module.css';

export const SectionContainer = ({className, ...props}: ComponentPropsWithoutRef<'div'>) => (
    <div {...props} className={cx(styles.sectionContainer, className)}/>
);

/** Se mantiene generico para que `options`/`render` sigan infiriendo el tipo del item. */
export const MonthEventFormSelect = <T,>({className, ...props}: ComponentProps<typeof FormSelect<T>>) => (
    <FormSelect {...props} className={cx(styles.monthEventFormSelect, className)}/>
);
