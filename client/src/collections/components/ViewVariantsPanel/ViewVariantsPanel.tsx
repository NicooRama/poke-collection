import React, {useState} from 'react';
import {FlexContainer} from '@consus/react-ui';
import {CollectionVariant} from "../../collection.interface";
import {ViewVariantCard} from "../ViewVariantCard/ViewVariantCard";
import styles from './ViewVariantsPanel.module.css';
import {cx} from '../../../shared/styles/cx';

export interface ViewVariantsPanelProps {
    className?: string;
    variants: CollectionVariant[];
    onVariantChange: (variant: CollectionVariant) => void;
    "data-testid"?: string;
}

export const ViewVariantsPanel = ({variants, onVariantChange, ...props}: ViewVariantsPanelProps) => {
    const [activeVariant, setActiveVariant] = useState<CollectionVariant | undefined>(undefined);

    const handleClick = (variant) => {
        const newActiveVariant = activeVariant === variant ? undefined : variant;
        setActiveVariant(newActiveVariant);
        onVariantChange(newActiveVariant);
    }
    return (<FlexContainer data-testid={"view-variants-panel"}
                       {...props} className={cx(styles.container, (props as {className?: string}).className)}>
        {
            variants.map((variant) => {
                return <ViewVariantCard variant={variant} key={variant.name} active={activeVariant === variant}
                                        onClick={() => handleClick(variant)}
                />
            })
        }
    </FlexContainer>)
};
