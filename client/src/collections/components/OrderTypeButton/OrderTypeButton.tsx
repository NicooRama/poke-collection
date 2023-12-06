import React, {useState} from 'react';
import styled from 'styled-components';
import {ToggleButton} from "@consus/react-ui";
import {faLink, faListOl} from "@fortawesome/free-solid-svg-icons";

const Container = styled.div`
`

export interface OrderTypeButtonProps {
    onChange: (value: boolean) => void;
    "data-testid"?: string;
}

export const OrderTypeButton = ({
                                    onChange,
                                    ...props
                                }: OrderTypeButtonProps) => {
    const [enabled, setEnabled] = useState(true);

    const handleChange = () => {
        const updatedEnabled = !enabled;
        setEnabled(updatedEnabled);
        onChange(updatedEnabled);
    }

    return (<ToggleButton enabled={enabled}
                          enabledIcon={faLink}
                          disabledIcon={faListOl}
                          onClick={handleChange}
                          color={'gray.black'}
                          variant={'tertiary'}
                          title={enabled ? 'Ver por evoluciones' : 'Ver por pokedex'}
                          {...props}
    />)
};
