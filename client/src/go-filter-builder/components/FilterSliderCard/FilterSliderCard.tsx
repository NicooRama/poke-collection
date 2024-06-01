import React from 'react';

import styled, { css } from 'styled-components';
import {FilterCard, SliderContainer} from "../filter.layout";
import {FilterSlider} from "../FilterSlider/FilterSlider";
import {NegateCard} from "../NegateCard/NegateCard";

const SliderCard = styled(FilterCard)`
    width: 100%;
    cursor: default;
    
        ${({marks = []}: any) =>
            marks.length > 0 &&
            css`
                padding-top: ${({theme}: any) => theme.spacing.lg}px;
                padding-bottom: ${({theme}: any) => theme.spacing.lg}px;
            `}
`

//agregar cards en forma de shortcuts
export const FilterSliderCard = ({option, active, onClick, onChange, negateActive, onNegateClick}) => {
    return (
        <SliderCard
            onClick={onClick}
            active={active}
            marks={option.range.marks}
        >
            {
                active && <NegateCard active={negateActive} onClick={onNegateClick} size={'xs'} onCorner={true} />
            }
            <SliderContainer size={'large'} onClick={e => e.stopPropagation()}>
                <FilterSlider onChange={onChange}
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
        </SliderCard>
    )
}
