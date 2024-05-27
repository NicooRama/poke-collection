import React from 'react';
import {Text} from '@consus/react-ui';

import styled from 'styled-components';

const Container = styled.div`
`

export interface FilterSectionTitleProps {
    title: string;
    options: any[];
    "data-testid"?: string;
}

export const FilterSectionTitle = ({options, title}: FilterSectionTitleProps) => {
    return (<Text size={'sm'} weight={'semiBold'}>{title} {options.length > 0 &&
        <span>({options.length})</span>}</Text>)
};
