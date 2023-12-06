import React from 'react';
import styled from 'styled-components';
import {Switch, useSingleValueFilter} from "@consus/react-ui";
import {statusList} from "../../../groups/group.interface";

const Container = styled.div`
`

export interface VariantSwitchProps {
    "data-testid"?: string;
}

const variantsList = [
    {
        value: 'normal',
        label: 'Normal'
    },
    {
        value: 'shiny',
        label: 'Shiny'
    }
]

export const VariantSwitch = () => {
    const [variant, changeFilter] = useSingleValueFilter(variantsList, 'variant', 'value');

    const handleChangeStatus = (normal:boolean) => {
        changeFilter()(normal ? variantsList[0] : variantsList[1]);
    }

    const checked = variant?.value === 'normal' || variant?.value === undefined;

    return (
        <Switch checked={checked} onChange={handleChangeStatus} checkedText={'Normal'} unCheckedText={'Shiny'} width={100}/>
    )
};
;
