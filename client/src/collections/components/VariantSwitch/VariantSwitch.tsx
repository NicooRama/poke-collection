import React from 'react';
import {Switch, useSingleValueFilter} from "@consus/react-ui";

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

    /* v5 dejó de dibujar texto adentro del track (`checkedText`/`unCheckedText`
     * quedaron deprecados y ya no renderizan nada): la etiqueta va como `children`,
     * a la derecha, y cambia con el estado. */
    return (
        <Switch checked={checked} onChange={handleChangeStatus}>
            {checked ? 'Normal' : 'Shiny'}
        </Switch>
    )
};
;
