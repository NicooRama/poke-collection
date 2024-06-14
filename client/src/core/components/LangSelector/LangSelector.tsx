import React, {useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Select} from '@consus/react-ui';


import styled from 'styled-components';
import {lang} from "../../config";

const Container = styled.div`
`

const StyledSelect = styled(Select)`
    & > button.select {
        width: 45px;
    }
`

export interface LangSelectorProps {
    "data-testid"?: string;
}

export const LangSelector = ({...props}: LangSelectorProps) => {
    const {t} = useTranslation();
    const langs = t("lang", {returnObjects: true});

    const onLangChange = (option: {key: string, value: string}) => {
        localStorage.setItem("lang", option.key);
        window.location.reload();
    }

    const options = Object.entries(langs).map(([key, value]) => ({key, value}));

    return (<StyledSelect data-testid={"lang-selector"}
                          items={options}
                          render={(item) => item.value}
                          onChange={onLangChange}
                          selected={options.find(option => option.key === lang)}
                          {...props}>

    </StyledSelect>)
};
