import React from 'react';

import {FilterImage, ImageFilterCard} from "../filter.layout";
import {Text} from "@consus/react-ui";
import {NegateCard} from "../NegateCard/NegateCard";


export const FilterTypeCard = ({option, active, onClick, negateActive, onNegateClick}) => {
    return (
        <ImageFilterCard
            onClick={onClick}
            active={active}
        >
            {
                active && <NegateCard active={negateActive} onClick={onNegateClick} size={'xs'} onCorner={true}/>
            }
            <FilterImage src={`/poke-collection/assets/go/types/${option.value}.png`} alt={option.label}/>
            <Text size={'xxs'}>{option.label}</Text>
        </ImageFilterCard>
    )
}
