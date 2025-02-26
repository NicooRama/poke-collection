import React, {useState} from 'react';

import styled from 'styled-components';
import {FlexContainer} from '@consus/react-ui';
import {CollectionVariant} from "../../collection.interface";
import {ViewVariantCard} from "../ViewVariantCard/ViewVariantCard";

const Container = styled(FlexContainer)`
    width: fit-content;
    width: -moz-fit-content;
    flex-direction: column;
`

export interface ViewVariantsPanelProps {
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

    return (<Container data-testid={"view-variants-panel"}
                       {...props}>
        {
            variants.map((variant) => {
                return <ViewVariantCard variant={variant} key={variant.name} active={activeVariant === variant}
                                        onClick={() => handleClick(variant)}
                />
            })
        }
    </Container>)
};
