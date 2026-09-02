import React from 'react';
import {PokemonFilterName} from "../../../groups/components/PokemonFilterName";
import {StatusFilter} from "../../../core/components/StatusFilter/StatusFilter";
import {VariantSwitch} from "../VariantSwitch/VariantSwitch";
import {ComponentPropsWithoutRef} from 'react';
import {cx} from '../../../shared/styles/cx';
import styles from './FiltersPanel.module.css';

export const Content = ({className, ...props}: ComponentPropsWithoutRef<'div'>) => (
    <div {...props} className={cx(styles.content, className)}/>
);export const Icon = ({className, ...props}: ComponentPropsWithoutRef<'img'>) => (
    <img {...props} className={cx(styles.icon, className)}/>
);export const FiltersHeader = ({className, ...props}: ComponentPropsWithoutRef<'div'>) => (
    <div {...props} className={cx(styles.filtersHeader, className)}/>
);export const Container = ({className, ...props}: ComponentPropsWithoutRef<'div'>) => (
    <div {...props} className={cx(styles.container, className)}/>
);export const VariantFilters = ({className, ...props}: ComponentPropsWithoutRef<'div'>) => (
    <div {...props} className={cx(styles.variantFilters, className)}/>
);export const FiltersPanel = ({className = ''}) => {
    return (<Container className={className}>
        <Content>
            <FiltersHeader>
                <VariantSwitch/>
                <PokemonFilterName/>
            </FiltersHeader>
            <StatusFilter/>
        </Content>
    </Container>)
};
