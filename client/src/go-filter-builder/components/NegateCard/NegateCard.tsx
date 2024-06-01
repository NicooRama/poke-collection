import React from 'react';


import styled, {css} from 'styled-components';
import {FilterCard} from "../filter.layout";
import {fontAwesomeToIcon, Icon} from "@consus/react-ui";
import {faExclamation} from '@fortawesome/free-solid-svg-icons';

export type NegateCardSize = 'xs' | 'md';

export const Container = styled(FilterCard)<{size: NegateCardSize, onCorner: boolean}>`
    display: flex;
    height: auto;
    min-width: 50px;
    ${({theme, size}: any) =>
            size === 'xs' &&
            css`
               padding: ${theme.spacing.xxs}px;
                min-width: 0;
            `}
    ${({onCorner}: any) =>
            onCorner &&
            css`
                position: absolute;
                top: 0;
                right: 0;
            `}
`

export interface NegateCardProps {
    active: boolean;
    onClick: (e?: any) => void;
    "data-testid"?: string;
    size?: NegateCardSize;
    onCorner?: boolean;
}

export const NegateCard = ({
                               active,
                               onClick,
                               onCorner = false,
                               size = 'md',
                               ...props
                           }: NegateCardProps) => {
    const iconSize = size === 'xs' ? 12 : 20;

    return (<Container active={active} onClick={onClick} size={size} onCorner={onCorner} {...props}>
        <Icon icon={fontAwesomeToIcon(faExclamation)} color={'gray.dark'} width={iconSize} height={iconSize}/>
    </Container>)
};
