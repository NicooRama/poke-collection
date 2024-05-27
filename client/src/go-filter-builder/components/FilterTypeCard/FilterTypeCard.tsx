import React from 'react';

import {FilterImage, ImageFilterCard} from "../filter.layout";
import {Text} from "@consus/react-ui";


export const FilterTypeCard = ({option, active, onClick}) => {
    return (
        <ImageFilterCard
            onClick={onClick}
            active={active}
        >
            <FilterImage src={`/assets/go/types/${option.value}.png`} alt={option.label}/>
            <Text size={'xxs'}>{option.label}</Text>
        </ImageFilterCard>
    )
}
