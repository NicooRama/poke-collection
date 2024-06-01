import React, {useEffect, useState} from 'react';

import styled, { css } from 'styled-components';
import {
    FilterCard,
    FilterContainer,
    FilterImage,
    FilterVariantContainer,
    ImageFilterCard
} from "../../components/filter.layout";
import {FilterSectionTitle} from "../../components/FilterSectionTitle/FilterSectionTitle";
import {Filter} from "../../goFilter.constants";
import {Card, CheckOptionsSlider, fontAwesomeToIcon, Icon, mobileMediaQuery} from "@consus/react-ui";
import { faTimes } from '@fortawesome/free-solid-svg-icons';
import {NegateCard} from "../../components/NegateCard/NegateCard";

const StyledImageFilterCard = styled(ImageFilterCard)<{isBlankImage: boolean}>`
    width: auto;
    user-select: none;
    
    ${({isBlankImage}: any) =>
            isBlankImage &&
            css`
                img {
                    filter: brightness(0.5);
                }
            `}
`



export const Content = styled.div`
    display: grid;
    grid-template-columns: 1fr auto;
    gap: ${({theme}: any) => theme.spacing.sm}px;
`


export interface FilterSingleOptionSectionProps {
    title: string;
    filter: Filter;
    onChange: (selected: { options: Filter[] | string[], value: string, connector: string }) => void;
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
    const [selected, setSelected] = useState<any>({options: [], value: '', connector: ',', negated: false});
    const active = selected.options.length > 0;

    useEffect(() => {
        onChange(selected);
    }, [selected]);

    const getActivateStatus = () => {
        return {
            ...selected,
            options: [filter] as Filter[],
        }
    }

    const getDeactivateStatus = () => {
        return {
            options: [] as Filter[],
            value: '',
            connector: ',',
            negated: false,
        }
    }

    const onClick = () => {
        const updatedSelected = !active ?  getActivateStatus(): getDeactivateStatus();
        setSelected(updatedSelected);
    }

    const onNegateClick = () => {
        const updatedNegated = !selected.negated
        if(updatedNegated) {
            setSelected({
                ...getActivateStatus(),
                negated: updatedNegated
            });
            return;
        }

        setSelected({
            ...selected,
            negated: updatedNegated
        });
    }

    return (<FilterVariantContainer {...props}>
        <FilterSectionTitle title={title} options={[]}/>
        <Content>
            <StyledImageFilterCard
                onClick={onClick}
                active={active}
                isBlankImage={isBlankImage}
            >
                <FilterImage src={image} alt={filter.name}/>
            </StyledImageFilterCard>
            <NegateCard active={selected.negated} onClick={onNegateClick} />
        </Content>
    </FilterVariantContainer>)
};
