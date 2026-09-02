import React from 'react';
import {FilterImage, ImageFilterCard} from "../filter.layout";
import {FilterShortcut} from "../../goFilter.interface";
import {Text} from "@consus/react-ui";
import styles from './FilterAgeShortcutCard.module.css';

export interface FilterAgeShortcutCardProps {
    active: boolean;
    shortcut: FilterShortcut;
    onClick: (shortcut: FilterShortcut) => void;
    "data-testid"?: string;
    [props: string]: any;
}

export const FilterAgeShortcutCard = ({shortcut, active, onClick, ...props}:FilterAgeShortcutCardProps) => {
    return (<ImageFilterCard className={styles.styledImageFilterCard}
        active={active}
        onClick={() => onClick(shortcut)}
        {...props}>
        <FilterImage src={`/poke-collection/assets/go/age/${shortcut.key}.png`} alt={shortcut.label}/>
        <Text size={'xxs'}>{shortcut.label}</Text>
        <Text size={'xxs'}>{shortcut.value}</Text>
    </ImageFilterCard>)
};
