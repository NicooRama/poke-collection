import React from 'react';


import styled from 'styled-components';
import {CollectionVariant} from "../../collection.interface";
import {variantIconMap} from "../../collection.utils";
import {StatusTagList} from "../../../core/components/StatusFilter/StatusTagList";
import {Icon} from "../FiltersPanel/FiltersPanel";
import {statusList} from "../../../groups/group.interface";
import {mobileMediaQuery, useSingleValueFilter} from "@consus/react-ui";

const Container = styled.div`
    display: flex;
    align-items: center;
    gap: ${({theme}: any) => theme.spacing.sm}px;
    border: 1px solid ${({theme}) => theme.colors.border};
    border-radius: ${({theme}: any) => theme.borderRadius}px;
    padding: ${({theme}: any) => theme.spacing.xs}px;
    flex-grow: 1;

    .status-tag-list {
        flex-wrap: nowrap;
    }

    ${mobileMediaQuery} {
        flex-grow: 0;
    }
`

export interface VariantFilterProps {
    variant: CollectionVariant;
    "data-testid"?: string;
}

export const VariantFilter = ({variant, ...props}:VariantFilterProps) => {
    const [status, changeFilter] = useSingleValueFilter(statusList, `variants.${variant.type}`, 'value');

    const onVariantStatusChange = (status) => {
        changeFilter()(status);
    }

    return (<Container data-testid={"variant-filter"}
        {...props}>
        <Icon src={variantIconMap[variant.type]} alt={variant.name} title={variant.name}/>
        <StatusTagList selected={status} onChange={onVariantStatusChange} size={'xs'} />
    </Container>)
};
