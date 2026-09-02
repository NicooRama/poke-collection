import React from 'react';
import {CollectionVariant} from "../../collection.interface";
import {Card} from '@consus/react-ui';
import {variantIconMap} from "../../collection.utils";
import styles from './ViewVariantCard.module.css';
import {cx} from '../../../shared/styles/cx';

export interface ViewVariantCardProps {
    variant: CollectionVariant;
    active?: boolean;
    "data-testid"?: string;
    [props: string]: any;
}

export const ViewVariantCard = ({variant, active = false, ...props}:ViewVariantCardProps) => {
    return (<Card className={cx(styles.container, active && styles.active)} data-testid={"view-variant-card"}
        {...props}>
        <img className={styles.image}  src={variantIconMap[variant.type]} alt={variant.name} title={variant.name} />
    </Card>)
};
