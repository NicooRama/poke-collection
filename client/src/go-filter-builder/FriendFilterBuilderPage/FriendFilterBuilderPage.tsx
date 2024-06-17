import React, {useMemo} from 'react';


import styled from 'styled-components';
import {useConnectors} from "../hooks/useConnectors";
import {useFiltersSelected} from "../hooks/useFiltersSelected";
import {buildFilter} from "../goFilter.builders";
import {FilterPreview} from "../components/FilterPreview/FilterPreview";
import {FilterConnectorButton} from "../components/FilterConnectorButton/FilterConnectorButton";
import {useFriendFilterConfigs} from "../hooks/useFriendFilterConfigs";
import {Container} from "@consus/react-ui";
import { isLastElement } from '@consus/js-utils';

const Content = styled.div`
    display: flex;
    gap: ${({theme}: any) => theme.spacing.sm}px;
    flex-direction: column;
`

const FiltersContainer = styled.div`
    display: flex;
    gap: ${({theme}: any) => theme.spacing.sm}px;
    flex-direction: column;
`

export interface FriendFilterBuilderPageProps {
    "data-testid"?: string;
}

export const FriendFilterBuilderPage = ({...props}:FriendFilterBuilderPageProps) => {
    const configs = useFriendFilterConfigs();
    const filtersConfig = useMemo(() => configs, Object.values(configs).map((c) => c.filter.id));
    const {connectors, updateConnector} = useConnectors(Object.keys(configs).length);
    const {filtersSelected, handleFilterChange} = useFiltersSelected(filtersConfig);

    const filterConfigKeys = Object.keys(filtersConfig);
    const filter = buildFilter(filtersConfig, filtersSelected, connectors);

    return (
        <>
            <FilterPreview filter={filter} />
            <Container data-testid={"go-filter-builder-page"}
                       {...props}>
                <Content>
                    <FiltersContainer>
                        {
                            filterConfigKeys.map((key, index) => {
                                const {filter, component: Component, componentProps = {}} = filtersConfig[key];
                                return <>
                                    <Component key={filter.name}
                                               title={filter.name}
                                               filter={filter}
                                               onChange={handleFilterChange(key)}
                                               {...componentProps}/>
                                    {!isLastElement(filterConfigKeys, index) &&
                                        <FilterConnectorButton connector={connectors[index]}
                                                               onChange={updateConnector(index)}/>}
                                </>
                            })
                        }
                    </FiltersContainer>
                </Content>
            </Container>
        </>
    )
};
