import React from 'react';


import {FilterImage, ImageFilterCard} from "../filter.layout";
import {Text} from "@consus/react-ui";
import {FilterShortcut} from "../../goFilter.constants";

export interface FilterCpShortcutCardProps {
    active: boolean;
    shortcut: FilterShortcut;
    onClick: (shortcut: FilterShortcut) => void;
    "data-testid"?: string;
    [props: string]: any;
}

export const FilterCpShortcutCard = ({shortcut, active, onClick, ...props}:FilterCpShortcutCardProps) => {
    return (<ImageFilterCard
        active={active}
        onClick={() => onClick(shortcut)}
        {...props}>
        <FilterImage src={`/poke-collection/assets/go/pvp/${shortcut.key}.png`} alt={shortcut.label}/>
        <Text size={'xxs'}>{shortcut.label}</Text>
        <Text size={'xxs'}>{shortcut.value}</Text>
    </ImageFilterCard>)
};
