import React, {useEffect, useState} from 'react';
import {FilterContainer, FilterImage, FilterVariantContainer, ImageFilterCard} from "../../components/filter.layout";
import {FilterSectionTitle} from "../../components/FilterSectionTitle/FilterSectionTitle";
import {Filter, FilterShortcut} from "../../goFilter.interface";
import {FilterSliderCard} from "../../components/FilterSliderCard/FilterSliderCard";
import styled from 'styled-components';
import {Text, CheckOptionsSlider, cssHorizontalScroll, mobileMediaQuery, swiperScrollBar} from "@consus/react-ui";
import {FilterSliderUtils} from "../../components/FilterSlider/filterSlider.utils";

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

    padding: ${({theme}: any) => theme.spacing.xs}px;
    margin: -${({theme}: any) => theme.spacing.xs}px;
    
    ${mobileMediaQuery} {
        //overflow: visible;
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

const defaultValue = (filter: Filter) => {
    return `${filter.key}${FilterSliderUtils.rangeToValue(filter.range?.defaultValue as [number, number])}`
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
    const [selected, setSelected] = useState<any>({options: [], value: defaultValue(filter), connector: ',', negated: false});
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
            setSelected({
                ...selected,
                options: [],
                value: ``,
            });
        }
    }

    const onNegateClick = () => (e) => {
        e.stopPropagation();
        setSelected({
            ...selected,
            negated: !selected.negated,
        });
    }

    const isNegateActive = () => {
        return selected.options.length > 0 && selected.negated;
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
                    onChange: handleSliderChange,
                    negateActive: isNegateActive(),
                    onNegateClick: onNegateClick(),
                })}/>
        </FilterContainer>
    </FilterVariantContainer>)
};
