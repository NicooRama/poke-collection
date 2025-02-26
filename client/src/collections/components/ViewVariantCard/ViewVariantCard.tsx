import React from 'react';


import styled from 'styled-components';
import {CollectionVariant} from "../../collection.interface";
import {Card} from '@consus/react-ui';
import {variantIconMap} from "../../collection.utils";

const Container = styled(Card)`
    &:hover {
        cursor: pointer;
        background-color: ${({theme}: any) => theme.colors.primary.light};
    }
    
    &.active {
        background-color: ${({theme}: any) => theme.colors.primary.normal};
    }
`

const Image = styled.img`
    display: flex;
    width: 30px;
    height: auto;
`

export interface ViewVariantCardProps {
    variant: CollectionVariant;
    active?: boolean;
    "data-testid"?: string;
    [props: string]: any;
}

export const ViewVariantCard = ({variant, active = false, ...props}:ViewVariantCardProps) => {
    return (<Container data-testid={"view-variant-card"}
                       className={active ? 'active' : ''}
        {...props}>
        <Image  src={variantIconMap[variant.type]} alt={variant.name} title={variant.name} />
    </Container>)
};
