import React from 'react';
import {Button} from "@consus/react-ui";


export interface FilterConnectorButtonProps {
    connector: string;
    onChange: (updatedConnector: string) => void;
    "data-testid"?: string;
    [props: string]: any;
}

export const FilterConnectorButton = ({
                                          connector,
                                          onChange,
                                          ...props
                                      }: FilterConnectorButtonProps) => {
    return (<Button variant={'primary'}
                    onClick={() => onChange(connector === '&' ? ',' : '&')}
                    {...props}
    >{connector === '&' ? 'y' : 'o'}</Button>)
};
