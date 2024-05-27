import React from 'react';
import {FilterImage, ImageFilterCard} from "../filter.layout";
import {StrUtils} from "@consus/js-utils";
import {Text} from "@consus/react-ui";

export const FilterRatingCard = ({option, active, onClick}) => {
    return (
        <ImageFilterCard
            onClick={onClick}
            active={active}
        >
            <FilterImage
                src={`/assets/go/rating/${StrUtils.removeLastChar(option.value)}.png`}
                alt={option.label}/>
            <Text size={'xxs'}>{option.label}</Text>
        </ImageFilterCard>
    )
}
