import React from 'react';

import {FilterCard, SliderContainer} from "../filter.layout";
import {FilterSlider} from "../FilterSlider/FilterSlider";
import {NegateCard} from "../NegateCard/NegateCard";
import styles from "./FilterSliderCard.module.css";

//agregar cards en forma de shortcuts
export const FilterSliderCard = ({option, active, onClick, onChange, negateActive, onNegateClick}) => {
    return (
        <FilterCard
            className={styles.sliderCard}
            onClick={onClick}
            active={active}
            data-with-marks={(option.range.marks?.length ?? 0) > 0 || undefined}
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
        </FilterCard>
    )
}
