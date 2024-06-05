import React from 'react';

import styled from 'styled-components';
import {FilterImage, ImageFilterCard} from "../filter.layout";
import {FilterShortcut} from "../../goFilter.constants";
import {Text} from "@consus/react-ui";

const StyledImageFilterCard = styled(ImageFilterCard)`
    width: 90px;
`

export interface FilterAgeShortcutCardProps {
    active: boolean;
    shortcut: FilterShortcut;
    onClick: (shortcut: FilterShortcut) => void;
    "data-testid"?: string;
    [props: string]: any;
}

export const FilterAgeShortcutCard = ({shortcut, active, onClick, ...props}:FilterAgeShortcutCardProps) => {
    return (<StyledImageFilterCard
        active={active}
        onClick={() => onClick(shortcut)}
        {...props}>
        <FilterImage src={`/poke-collection/assets/go/age/${shortcut.key}.png`} alt={shortcut.label}/>
        <Text size={'xxs'}>{shortcut.label}</Text>
        <Text size={'xxs'}>{shortcut.value}</Text>
    </StyledImageFilterCard>)
};
