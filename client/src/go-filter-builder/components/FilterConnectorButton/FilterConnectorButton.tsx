import React from 'react';
import {Button} from "@consus/react-ui";
import { useTranslation } from 'react-i18next';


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
    const {t} = useTranslation();

    return (<Button variant={'primary'}
                    onClick={() => onChange(connector === '&' ? ',' : '&')}
                    {...props}
    >{connector === '&' ? t('go.filter.connectors.and') : t('go.filter.connectors.or')}</Button>)
};
