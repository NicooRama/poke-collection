import React, {useState} from 'react';


import styled from 'styled-components';
import {Filter} from "../../goFilter.constants";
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
    const [selected, setSelected] = useState({options: [], connector: ','});

    const handleSelectOptions = (selectedOptions) => {
        const updatedSelected = {
            ...selected,
            options: selectedOptions.map(option => option.value),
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

    return (<FilterVariantContainer data-testid={"filter-options-section"}
                                    {...props}>
        <FilterSectionTitle title={title} options={selected.options}/>
        <FilterContainer>
            <StyledCheckOptionsSlider
                options={filter.options}
                onChange={handleSelectOptions}
                render={render}/>
            {
                showConnectorButton && <FilterConnectorButton connector={selected.connector}
                                                              variant={'secondary'}
                                                              onChange={handleChangeConnector}
                />
            }
        </FilterContainer>
    </FilterVariantContainer>)
};
