import React, {useState} from 'react';


import styled from 'styled-components';
import {Filter, FilterOption} from "../../goFilter.interface";
import {FilterContainer, FilterVariantContainer, StyledCheckOptionsSlider} from "../../components/filter.layout";
import {FilterConnectorButton} from "../../components/FilterConnectorButton/FilterConnectorButton";
import {FilterSectionTitle} from "../../components/FilterSectionTitle/FilterSectionTitle";

const Container = styled.div`
`


export interface FilterOptionsSectionProps {
    title: string;
    filter: Filter;
    "data-testid"?: string;
    initialConnector?: ',' | '&';
    showConnectorButton?: boolean;
    onChange: (selected: { options: string[], connector: string }) => void;
    render: any;
}

export const FilterOptionsSection = ({
                                         title,
                                         filter,
                                         initialConnector = ',',
                                         render,
                                         showConnectorButton = true,
                                         onChange,
                                         ...props
                                     }: FilterOptionsSectionProps) => {
    const [selected, setSelected] = useState<any>({options: [], connector: ','});

    //quedo muy engorroso
    const handleSelectOptions = (selectedOptions) => {
        const actualValues: string[] = selected.options;
        console.log(selectedOptions)
        const updatedValues = selectedOptions.map(option => option.value)
            .map(updatedValue => {
                const isNegated = actualValues.some(value => value === `!${updatedValue}`);
                if(isNegated) {
                    return `!${updatedValue}`;
                }
                return updatedValue;
            })
        ;
        const updatedSelected = {
            ...selected,
            options: updatedValues,
        }
        setSelected(updatedSelected);
        onChange(updatedSelected);
    }

    const handleChangeConnector = (updatedConnector) => {
        const updatedSelected = {
            ...selected,
            connector: updatedConnector
        }
        setSelected(updatedSelected);
        onChange(updatedSelected);
    }

    //quedo muy engorroso
    const onNegateClick = (option) => (e) => {
        e.stopPropagation();
        const actualValues: string[] = [...selected.options];
        const index = actualValues.findIndex(value => option.value === value || `!${option.value}` === value);
        if(index < 0) {
            return;
        }

        actualValues[index] = actualValues[index] === option.value ? `!${option.value}` : option.value;

        const updatedSelected = {
            ...selected,
            options: actualValues,
        }
        setSelected(updatedSelected);
        onChange(updatedSelected);
    }

    const isNegateActive = (option) => {
        return selected.options.some(value => value === `!${option.value}`);
    }

    return (<FilterVariantContainer data-testid={"filter-options-section"}
                                    {...props}>
        <FilterSectionTitle title={title} options={selected.options}/>
        <FilterContainer>
            <StyledCheckOptionsSlider
                options={filter.options}
                comparator={(option) => (selected) => option.id === selected.id}
                onChange={handleSelectOptions}
                render={({option, active, onClick}) => render({
                    option,
                    active,
                    onClick,
                    negateActive: isNegateActive(option),
                    onNegateClick: onNegateClick(option)})
            }/>
            {
                showConnectorButton && <FilterConnectorButton connector={selected.connector}
                                                              variant={'secondary'}
                                                              onChange={handleChangeConnector}
                />
            }
        </FilterContainer>
    </FilterVariantContainer>)
};
