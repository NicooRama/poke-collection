import React, {useEffect, useState} from 'react';


import styled from 'styled-components';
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

const StatFilterCard = styled(FilterCard)`
    display: flex;
    flex-direction: column;
    width: 120px;
`

const StatsFilterConnectorButton = styled(FilterConnectorButton)`
    height: 58px !important;
`

export interface FilterStatsOptionsSectionProps {
    "data-testid"?: string;
    onChange: (selected: { options: Filter[], values: {attack: number, def: number, hp: number}, connector: string }) => void;

}

export const FilterStatsOptionsSection = ({
                                             onChange
                                         }: FilterStatsOptionsSectionProps) => {
    const [statsSelected, setStatsSelected] = useState({
        options: [], connector: '&', values: {
            attack: 0,
            def: 0,
            hp: 0,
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
                    [statKey]: value
                }
            }))
        }
    }

    const onStatFilterClick = (selectedOptions) => {
        setStatsSelected({
            ...statsSelected,
            options: selectedOptions,
        });
    }

    return (<FilterVariantContainer>
        <FilterSectionTitle title={'Estadistica'} options={statsSelected.options}/>
        <FilterContainer>
            <StyledCheckOptionsSlider
                options={statsFilter.options}
                onChange={onStatFilterClick}
                render={({option, active, onClick}) => {
                    return (
                        <StatFilterCard
                            onClick={onClick}
                            active={active}
                        >
                            <Text size={'sm'}>{option.name}</Text>
                            <SliderContainer onClick={e => e.stopPropagation()}>
                                <FilterSlider onChange={handleSliderChange(option.key)}
                                              defaultValue={option.range.defaultValue}
                                              min={option.range.start}
                                              max={option.range.end}
                                              step={option.range.step}
                                              dots={option.range.dots}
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
