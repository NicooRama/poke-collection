import React, {useEffect, useState} from 'react';
import {FilterContainer, FilterVariantContainer} from '../../components/filter.layout';
import {FilterSectionTitle} from "../../components/FilterSectionTitle/FilterSectionTitle";
import {Filter, FilterShortcut} from "../../goFilter.interface";
import {FilterSliderCard} from "../../components/FilterSliderCard/FilterSliderCard";
import {swiperScrollBar} from '@consus/react-ui';
import {StyledCheckOptionsSlider} from "../../components/filter.layout";
import {cx} from "../../../shared/styles/cx";
import styles from "./FilterSliderOptionsSection.module.css";
import {FilterSliderUtils} from "../../components/FilterSlider/filterSlider.utils";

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
            shortcuts.length > 0 && <div className={cx(styles.shortcuts, swiperScrollBar())}>
                {
                    shortcuts.map(shortcut => renderShortcut({
                        shortcut,
                        active: selectedShortcuts.some(s => s.key === shortcut.key),
                        onClick: onShortcutClick
                    }))
                }
            </div>
        }
        <FilterContainer>
            <StyledCheckOptionsSlider<any> className={styles.optionsSlider}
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
