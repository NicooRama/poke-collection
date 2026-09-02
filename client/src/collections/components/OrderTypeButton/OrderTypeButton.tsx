import React, {useState} from 'react';
import {ToggleButton} from "@consus/react-ui";
import {faLink, faListOl} from "@fortawesome/free-solid-svg-icons";

export interface OrderTypeButtonProps {
    className?: string;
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
                          intent={'neutral'}
                          variant={'ghost'}
                          title={enabled ? 'Ver por evoluciones' : 'Ver por pokedex'}
                          {...props}
    />)
};
