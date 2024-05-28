import React, {useEffect, useState} from 'react';

import styled, { css } from 'styled-components';
import {FilterContainer, FilterImage, FilterVariantContainer, ImageFilterCard} from "../../components/filter.layout";
import {FilterSectionTitle} from "../../components/FilterSectionTitle/FilterSectionTitle";
import {Filter} from "../../goFilter.constants";
import {CheckOptionsSlider, mobileMediaQuery} from "@consus/react-ui";

const StyledCheckOptionsSlider = styled(CheckOptionsSlider)`
    flex-wrap: wrap;
    width: 100%;
    overflow: visible;

    ${mobileMediaQuery} {
        overflow: visible;
        flex-wrap: wrap;
    }
`

const StyledImageFilterCard = styled(ImageFilterCard)<{isBlankImage: boolean}>`
    ${({isBlankImage}: any) =>
            isBlankImage &&
            css`
                img {
                    filter: brightness(0.5);
                }
            `}
    
    ${mobileMediaQuery} {
        width: 100%;
    }
`

export interface FilterSingleOptionSectionProps {
    title: string;
    filter: Filter;
    onChange: (selected: { options: [], value: string, connector: string }) => void;
    image: string;
    isBlankImage?: boolean;
    "data-testid"?: string;
}

export const FilterSingleOptionSection = ({
                                              title,
                                              filter,
                                              onChange,
                                              image,
                                              isBlankImage,
                                              ...props
                                          }: FilterSingleOptionSectionProps) => {
    const [selected, setSelected] = useState<any>({options: [], value: '', connector: ','});

    useEffect(() => {
        onChange(selected);
    }, [selected]);

    const onOptionClick = (selectedOptions) => {
        setSelected({
            ...selected,
            options: selectedOptions,
        });
    }

    return (<FilterVariantContainer {...props}>
        <FilterSectionTitle title={title} options={[]}/>
        <FilterContainer>
            <StyledCheckOptionsSlider
                options={[filter]}
                onChange={onOptionClick}
                render={({active, onClick}) => <StyledImageFilterCard
                    onClick={onClick}
                    active={active}
                    isBlankImage={isBlankImage}
                >
                    <FilterImage src={image} alt={filter.name}/>
                </StyledImageFilterCard>}/>
        </FilterContainer>
    </FilterVariantContainer>)
};
