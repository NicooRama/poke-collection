import React from 'react';
import {CollectionVariant} from "../../collection.interface";
import {variantIconMap} from "../../collection.utils";
import {objectStatusList, StatusTagList} from "../../../core/components/StatusFilter/StatusTagList";
import {Icon} from "../FiltersPanel/FiltersPanel";
import {useSingleValueFilter} from '@consus/react-ui';
import styles from './VariantFilter.module.css';
import {cx} from '../../../shared/styles/cx';

export interface VariantFilterProps {
    variant: CollectionVariant;
    "data-testid"?: string;
}

export const VariantFilter = ({variant, ...props}:VariantFilterProps) => {
    const [status, changeFilter] = useSingleValueFilter(objectStatusList, `variants.${variant.type}`, 'value');

    const onVariantStatusChange = (status) => {
        changeFilter()(status);
    }
    return (<div data-testid={"variant-filter"}
        {...props} className={cx(styles.container, (props as {className?: string}).className)}>
        <Icon src={variantIconMap[variant.type]} alt={variant.name} title={variant.name}/>
        <StatusTagList selected={status?.value ?? ''} onChange={onVariantStatusChange} size={'xs'} />
    </div>)
};
