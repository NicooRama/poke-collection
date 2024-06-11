import React, {useMemo, useState} from 'react';


import styled, {css} from 'styled-components';
import {Container, IconButton, Input, Text} from "@consus/react-ui";
import {FilterConnectorButton} from "../components/FilterConnectorButton/FilterConnectorButton";
import {isLastElement, StrUtils} from "@consus/js-utils";
import {useStickyActive} from "../../shared/hooks/useStickyActive";
import {faCopy} from '@fortawesome/free-regular-svg-icons';
import {toast} from 'react-toastify';
import {useFilterConfigs} from "../hooks/useFilterConfigs";

const Content = styled.div`
    display: flex;
    gap: ${({theme}: any) => theme.spacing.sm}px;
    flex-direction: column;
`

const previewHeight = 60;

const PreviewContainer = styled.div<{ isSticky: boolean }>`
    position: sticky;
    top: ${previewHeight}px;
    z-index: 2;
    background-color: ${({theme}) => theme.colors.body};

    ${({isSticky}: any) =>
            isSticky &&
            css`
                box-shadow: 0px 4px 9px -3px rgba(0, 0, 0, 0.25);
            `}
`

const Preview = styled.div<{ isSticky: boolean }>`
    border: 1px solid ${({theme}: any) => theme.colors.gray.dark};
    padding: ${({theme}: any) => theme.spacing.sm}px;
    border-radius: ${({theme}: any) => theme.borderRadius}px;
    display: flex;
    flex-direction: column;
    gap: ${({theme}: any) => theme.spacing.xs}px;

    ${({isSticky}: any) =>
            isSticky &&
            css`
                border-width: 0;
            `}
}
`

const InputContainer = styled.div`
    display: grid;
    grid-template-columns: 1fr auto;
    gap: ${({theme}: any) => theme.spacing.sm}px;
`

const FiltersContainer = styled.div`
    display: flex;
    gap: ${({theme}: any) => theme.spacing.sm}px;
    flex-direction: column;
`

export interface GoFilterBuilderPageProps {
    "data-testid"?: string;
}

export const GoFilterBuilderPage = ({...props}: GoFilterBuilderPageProps) => {
    const configs = useFilterConfigs();
    const filtersConfig = useMemo(() => configs, Object.values(configs).map((c) => c.filter.id));

    //TODO: mejorar esto
    const [filtersSelected, setFiltersSelected] = useState({
        type: {options: [], connector: ','},
        rating: {options: [], connector: ','},
        stats: {options: [], connector: '&', values: {attack: 0, defense: 0, hp: 0}},
        cp: {options: [], value: '', connector: ',', negated: false},
        year: {options: [], value: '', connector: ',', negated: false},
        age: {options: [], value: '', connector: ',', negated: false},
        shadow: {options: [], value: '', connector: ',', negated: false},
        shiny: {options: [], value: '', connector: ',', negated: false},
        purified: {options: [], value: '', connector: ',', negated: false},
        legendary: {options: [], value: '', connector: ',', negated: false},
        mythical: {options: [], value: '', connector: ',', negated: false},
        ultraBeast: {options: [], value: '', connector: ',', negated: false},
        xxs: {options: [], value: '', connector: ',', negated: false},
        xxl: {options: [], value: '', connector: ',', negated: false},
        evolveNew: {options: [], value: '', connector: ',', negated: false},
        megaLevel: {options: [], value: '', connector: ',', negated: false},
        buddyLevel: {options: [], value: '', connector: ',', negated: false},
        event: {options: [], value: '', connector: ',', negated: false},
    });

    const handleFilterChange = (key: string) => (selected) => {
        return setFiltersSelected((filtersSelected) => {
            return {
                ...filtersSelected,
                [key]: selected
            }
        })
    }

    const [connectors, setConnectors] = useState(['&', '&', '&', '&', '&', '&', '&', '&', '&', '&', '&', '&', '&', '&', '&', '&', '&', '&']);
    const stickyActive = useStickyActive(previewHeight);

    const updateConnector = (index: number) => (connector: string) => {
        setConnectors((connectors) => {
            const updatedConnectors = [...connectors];
            updatedConnectors[index] = connector;
            return updatedConnectors;
        })
    }

    const filterConfigKeys = Object.keys(filtersConfig);

    const buildFilter = () => {
        let search = '';
        const statements = filterConfigKeys.map(key => filtersConfig[key].buildValue(filtersSelected[key]));
        search = statements.map((s, i) => {
            if (!s || s === '&' || s === ',') return '';
            return `${s}${connectors[i]}`
        }).join('');
        search = StrUtils.removeLastChar(search);
        return search;
    }

    const filter = buildFilter();

    const copyFilter = async () => {
        if (!navigator.clipboard) {
            toast.error('No se puede copiar el filtro al portapapeles');
            return;
        }

        try {
            await navigator.clipboard.writeText(filter);
            toast.success('Filtro copiado al portapapeles');
        } catch (e) {
            toast.error('No se puede copiar el filtro al portapapeles');
        }
    }

    return (
        <>
            <PreviewContainer isSticky={stickyActive}>
                <Container>
                    <Preview isSticky={stickyActive}>
                        <Text size={'sm'} weight={'semiBold'}>Filtro construido</Text>
                        <InputContainer>
                            <Input value={filter}/>
                            <IconButton icon={faCopy} onClick={copyFilter}/>
                        </InputContainer>
                    </Preview>
                </Container>
            </PreviewContainer>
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
