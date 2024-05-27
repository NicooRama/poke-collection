import React, {useEffect, useState} from 'react';
import {FilterContainer, FilterImage, FilterVariantContainer, ImageFilterCard} from "../../components/filter.layout";
import {FilterSectionTitle} from "../../components/FilterSectionTitle/FilterSectionTitle";
import {Filter, FilterShortcut} from "../../goFilter.constants";
import {FilterSliderCard} from "../../components/FilterSliderCard/FilterSliderCard";
import styled from 'styled-components';
import {Text, CheckOptionsSlider, cssHorizontalScroll, mobileMediaQuery, swiperScrollBar} from "@consus/react-ui";

const StyledCheckOptionsSlider = styled(CheckOptionsSlider)`
    flex-wrap: wrap;
    width: 100%;
    overflow: visible;

    ${mobileMediaQuery} {
        overflow: visible;
        flex-wrap: wrap;
    }
`

const ShortcutsContainer = styled.div`
    display: flex;
    gap: ${({theme}: any) => theme.spacing.sm}px;
    ${({theme}) => swiperScrollBar(theme)}

    ${mobileMediaQuery} {
        overflow: auto;
        flex-wrap: nowrap;
        padding: ${({theme}: any) => theme.spacing.xs}px;
    }

    & > div {
        flex-grow: 1;

        ${mobileMediaQuery} {
            flex-grow: initial;
        }
    }
`

export interface FilterSliderOptionsSectionProps {
    title: string;
    filter: Filter;
    initialConnector?: ',' | '&';
    onChange: (selected: { options: [], value: string, connector: string }) => void;
    shortcuts?: FilterShortcut[];
    renderShortcut?: any;
    render?: any;
    "data-testid"?: string;
}

export const FilterSliderOptionsSection = ({
                                               title,
                                               filter,
                                               initialConnector = ',',
                                               render = FilterSliderCard,
                                               renderShortcut,
                                               onChange,
                                               shortcuts = [],
                                               ...props
                                           }: FilterSliderOptionsSectionProps) => {
    const [selected, setSelected] = useState<any>({options: [], value: '', connector: ','});
    //TODO: por ahora solo se puede un valor
    const [selectedShortcuts, setSelectedShortcuts] = useState<FilterShortcut[]>([]);

    useEffect(() => {
        onChange(selected);
    }, [selected]);

    const handleSliderChange = (value: string) => {
        setSelected(selected => ({
            ...selected,
            value: `${filter.key}${value}`,
        }));
        setSelectedShortcuts([]);
    }

    const onOptionClick = (selectedOptions) => {
        setSelected({
            ...selected,
            options: selectedOptions,
        });
        setSelectedShortcuts([]);
    }

    console.log(selectedShortcuts);

    const onShortcutClick = (shortcut) => {
        if (!selectedShortcuts.some(s => s.key === shortcut.key)) {
            setSelectedShortcuts([shortcut]);
            setSelected({
                ...selected,
                options: [shortcut],
                value: `${filter.key}${shortcut.value}`,
            });
        } else {
            setSelectedShortcuts([]);
        }
    }

    return (<FilterVariantContainer {...props}>
        <FilterSectionTitle title={title} options={[]}/>
        {
            shortcuts.length > 0 && <ShortcutsContainer>
                {
                    shortcuts.map(shortcut => renderShortcut({
                        shortcut,
                        active: selectedShortcuts.some(s => s.key === shortcut.key),
                        onClick: onShortcutClick
                    }))
                }
            </ShortcutsContainer>
        }
        <FilterContainer>
            <StyledCheckOptionsSlider
                options={[filter]}
                onChange={onOptionClick}
                render={({option, active, onClick}) => render({
                    option,
                    active,
                    onClick,
                    onChange: handleSliderChange
                })}/>
        </FilterContainer>
    </FilterVariantContainer>)
};
