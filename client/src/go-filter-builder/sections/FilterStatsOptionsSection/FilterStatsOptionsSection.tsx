import React, {useEffect, useState} from 'react';

import {FilterSectionTitle} from "../../components/FilterSectionTitle/FilterSectionTitle";
import {
    FilterCard,
    FilterContainer,
    FilterVariantContainer, SliderContainer,
    StyledCheckOptionsSlider
} from "../../components/filter.layout";
import {Filter} from "../../goFilter.interface";
import {FilterSlider} from "../../components/FilterSlider/FilterSlider";
import {Text} from "@consus/react-ui";
import {FilterConnectorButton} from "../../components/FilterConnectorButton/FilterConnectorButton";
import {NegateCard} from "../../components/NegateCard/NegateCard";
import styles from "./FilterStatsOptionsSection.module.css";

export interface FilterStatValue {value: number, negated: boolean}

export interface FilterStatsOptionsSectionProps {
    "data-testid"?: string;
    filter: Filter,
    title: string,
    onChange: (selected: { options: Filter[], values: {atk: FilterStatValue, def: FilterStatValue, hp: FilterStatValue}, connector: string }) => void;

}

export const FilterStatsOptionsSection = ({
    filter,
                                              title,
                                             onChange
                                         }: FilterStatsOptionsSectionProps) => {
    const [statsSelected, setStatsSelected] = useState({
        options: [], connector: '&', values: {
            atk: {
                value: 0,
                negated: false,
            },
            def: {
                value: 0,
                negated: false,
            },
            hp: {
                value: 0,
                negated: false,
            },
        }
    });

    useEffect(() => {
        onChange(statsSelected);
    }, [statsSelected]);

    const handleSliderChange = (id: string) => {
        return (value: string) => {
            setStatsSelected(statsSelected => ({
                ...statsSelected,
                values: {
                    ...statsSelected.values,
                    [id]: {
                        ...statsSelected.values[id],
                        value: value
                    }
                }
            }))
        }
    }

    const onNegateClick = (option) => (e) => {
        e.stopPropagation();
        setStatsSelected(statsSelected => ({
            ...statsSelected,
            values: {
                ...statsSelected.values,
                [option.id]: {
                    ...statsSelected.values[option.id],
                    negated: !statsSelected.values[option.id].negated,
                }
            }
        }))
    }

    const onStatFilterClick = (selectedOptions) => {
        setStatsSelected({
            ...statsSelected,
            options: selectedOptions,
        });
    }

    const negateActive = (option) => {
        return statsSelected.options.some((selectedOption: any) => selectedOption.id === option.id) && statsSelected.values[option.id].negated
    }

    return (<FilterVariantContainer>
        <FilterSectionTitle title={title} options={statsSelected.options}/>
        <FilterContainer>
            <StyledCheckOptionsSlider<any>
                options={filter.options ?? []}
                onChange={onStatFilterClick}
                render={({option, active, onClick}) => {
                    return (
                        <FilterCard
                            className={styles.statFilterCard}
                            onClick={onClick}
                            active={active}
                            data-with-marks={(option.range.marks?.length ?? 0) > 0 || undefined}
                        >
                            <NegateCard active={negateActive(option)} onClick={onNegateClick(option)} size={'xs'} onCorner={true} />
                            <Text size={'sm'}>{option.name}</Text>
                            <SliderContainer onClick={e => e.stopPropagation()}>
                                <FilterSlider onChange={handleSliderChange(option.id)}
                                              defaultValue={option.range.defaultValue}
                                              min={option.range.start}
                                              max={option.range.end}
                                              step={option.range.step}
                                              dots={option.range.dots}
                                              marks={option.range.marks?.reduce((acc, mark) => {
                                                  acc[mark] = mark;
                                                  return acc;
                                              }, {})}
                                />
                            </SliderContainer>
                        </FilterCard>
                    )
                }}/>
            <FilterConnectorButton className={styles.connectorButton} connector={statsSelected.connector}
                                        variant={'outline'}
                                        onChange={(updatedConnector) => setStatsSelected({
                                            ...statsSelected,
                                            connector: updatedConnector
                                        })}
            />
        </FilterContainer>
    </FilterVariantContainer>)
};
