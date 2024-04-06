import React from 'react';
import styled from 'styled-components';
import {CollectionVariant} from "../../collection.interface";
import {Status} from "../../../groups/group.interface";
import shadow from '../../assets/shadow.png';
import purified from '../../assets/purified.png';
import raid from '../../assets/raid.png';
import lucky from '../../assets/lucky.png';
import home from '../../assets/home.svg';
import {statusColorMap} from "../../../home/pokemon.utils";
import {ThemeColorIndex} from "@consus/react-ui";
import { getIn } from 'formik';

const Container = styled.div<{color: string}>`
    display: flex;
    border-radius: 100%;
    width: 18px;
    height: 18px;
    border: 2px solid ${({theme}) => theme.colors.gray.black};
    align-items: center;
    place-content: center;
    background-color: ${({theme, color}) => getIn(theme.colors,color)};
    cursor: pointer;
    
    &:hover {
        background-color: white;
    }
`

const iconSize = 16;

const Icon = styled.img`
    width: ${iconSize}px;
    height: ${iconSize}px;
`

export interface VariantIconProps {
    variant: CollectionVariant;
    status: Status;
    onClick: (status: Status, variant: CollectionVariant) => void | Promise<void>;
    "data-testid"?: string;
}

const iconMap = {
    shadow,
    purified,
    raid,
    lucky,
    home,
}

export const VariantIcon = ({variant, onClick, status = 'pending', ...props}: VariantIconProps) => {
    const handleStatusChange = () => {
        let updatedStatus: Status = 'pending';
        if(!status || status === 'pending') updatedStatus = 'owned';
        if(status === 'owned') updatedStatus = 'shipped';
        if(status === 'shipped') updatedStatus = 'pending';

        onClick(updatedStatus, variant);
    }

    return (<Container data-testid={"variant-icon"}
                       color={statusColorMap.get(status) as ThemeColorIndex}
                       onClick={handleStatusChange}
                       {...props}>
        <Icon src={iconMap[variant.type]} alt={variant.name} title={variant.name} />
    </Container>)
};
