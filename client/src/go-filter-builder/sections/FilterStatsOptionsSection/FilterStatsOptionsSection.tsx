import React, {useEffect, useState} from 'react';


import styled, { css } from 'styled-components';
import {FilterSectionTitle} from "../../components/FilterSectionTitle/FilterSectionTitle";
import {
    FilterCard,
    FilterContainer,
    FilterVariantContainer, SliderContainer,
    StyledCheckOptionsSlider
} from "../../components/filter.layout";
import {Filter, statsFilter} from "../../goFilter.constants";
import {FilterSlider} from "../../components/FilterSlider/FilterSlider";
import {Text} from "@consus/react-ui";
import {FilterConnectorButton} from "../../components/FilterConnectorButton/FilterConnectorButton";
import {NegateCard} from "../../components/NegateCard/NegateCard";

const StatFilterCard = styled(FilterCard)`
    display: flex;
    flex-direction: column;
    width: 120px;
    min-width: 150px;

    cursor: default;

    ${({marks = []}: any) =>
            marks.length > 0 &&
            css`
                padding-bottom: ${({theme}: any) => theme.spacing.lg}px;
            `}
`

const StatsFilterConnectorButton = styled(FilterConnectorButton)`
    height: 58px !important;
`

export interface FilterStatValue {value: number, negated: boolean}

export interface FilterStatsOptionsSectionProps {
    "data-testid"?: string;
    filter: Filter,
    title: string,
    onChange: (selected: { options: Filter[], values: {attack: FilterStatValue, defense: FilterStatValue, hp: FilterStatValue}, connector: string }) => void;

}

export const FilterStatsOptionsSection = ({
                                              title,
                                             onChange
                                         }: FilterStatsOptionsSectionProps) => {
    const [statsSelected, setStatsSelected] = useState({
        options: [], connector: '&', values: {
            attack: {
                value: 0,
                negated: false,
            },
            defense: {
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

    const handleSliderChange = (statKey: string) => {
        return (value: string) => {
            setStatsSelected(statsSelected => ({
                ...statsSelected,
                values: {
                    ...statsSelected.values,
                    [statKey]: {
                        ...[statKey],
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
                [option.key]: {
                    ...statsSelected.values[option.key],
                    negated: !statsSelected.values[option.key].negated,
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
        return statsSelected.options.some((selectedOption: any) => selectedOption.key === option.key) && statsSelected.values[option.key].negated
    }

    return (<FilterVariantContainer>
        <FilterSectionTitle title={title} options={statsSelected.options}/>
        <FilterContainer>
            <StyledCheckOptionsSlider
                options={statsFilter.options}
                onChange={onStatFilterClick}
                render={({option, active, onClick}) => {
                    return (
                        <StatFilterCard
                            onClick={onClick}
                            active={active}
                            marks={option.range.marks}
                        >
                            <NegateCard active={negateActive(option)} onClick={onNegateClick(option)} size={'xs'} onCorner={true} />
                            <Text size={'sm'}>{option.name}</Text>
                            <SliderContainer onClick={e => e.stopPropagation()}>
                                <FilterSlider onChange={handleSliderChange(option.key)}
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
                        </StatFilterCard>
                    )
                }}/>
            <StatsFilterConnectorButton connector={statsSelected.connector}
                                        variant={'secondary'}
                                        onChange={(updatedConnector) => setStatsSelected({
                                            ...statsSelected,
                                            connector: updatedConnector
                                        })}
            />
        </FilterContainer>
    </FilterVariantContainer>)
};
