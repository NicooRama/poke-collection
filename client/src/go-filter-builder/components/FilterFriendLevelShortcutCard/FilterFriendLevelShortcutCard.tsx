import React from 'react';

import {FilterShortcut} from "../../goFilter.interface";
import {FilterImage, ImageFilterCard} from "../filter.layout";
import styled from "styled-components";

const StyledImageFilterCard = styled(ImageFilterCard)`
    width: auto;
    img {
        width: 80px;
    }
`

export interface FilterFriendLevelShortcutCardProps {
    active: boolean;
    shortcut: FilterShortcut;
    onClick: (shortcut: FilterShortcut) => void;
    "data-testid"?: string;
    [props: string]: any;

}

export const FilterFriendLevelShortcutCard = ({
                                                  shortcut,
                                                  active,
                                                  onClick,
                                                  ...props
                                              }: FilterFriendLevelShortcutCardProps) => {
    return (<StyledImageFilterCard
        active={active}
        onClick={() => onClick(shortcut)}
        {...props}>
        <FilterImage src={`/poke-collection/assets/go/friend/level${shortcut.id}.png`} alt={shortcut.label}/>
    </StyledImageFilterCard>)
};
