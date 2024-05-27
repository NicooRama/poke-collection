import React, {useState} from 'react';


import styled, {css} from 'styled-components';
import {Container, Input, mobileMediaQuery, Text} from "@consus/react-ui";
import {ageFilter, cpFilter, Filter, ratingFilter, shadowFilter, typeFilter, yearFilter} from "../goFilter.constants";
import {FilterConnectorButton} from "../components/FilterConnectorButton/FilterConnectorButton";
import {isLastElement, StrUtils} from "@consus/js-utils";
import {FilterOptionsSection} from "../sections/FilterOptionsSection/FilterOptionsSection";
import {FilterTypeCard} from "../components/FilterTypeCard/FilterTypeCard";
import {FilterRatingCard} from "../components/FilterRatingCard/FilterRatingCard";
import {FilterStatsOptionsSection} from "../sections/FilterStatsOptionsSection/FilterStatsOptionsSection";
import {FilterSliderOptionsSection} from "../sections/FilterSliderOptionsSection/FilterSliderOptionsSection";
import {FilterSliderCard} from "../components/FilterSliderCard/FilterSliderCard";
import {FilterCpShortcutCard} from "../components/FilterCpShortcutCard/FilterCpShortcutCard";
import {useStickyActive} from "../../shared/hooks/useStickyActive";
import {FilterAgeShortcutCard} from "../components/FilterAgeShortcutCard/FilterAgeShortcutCard";
import {FilterSingleOptionSection} from "../sections/FilterSingleOptionSection/FilterSingleOptionSection";

const Content = styled.div`
    display: flex;
    gap: ${({theme}: any) => theme.spacing.sm}px;
    flex-direction: column;
`

const previewHeight = 60;

const Preview = styled.div<{ isSticky: boolean }>`
    border: 1px solid ${({theme}: any) => theme.colors.gray.dark};
    padding: ${({theme}: any) => theme.spacing.sm}px;
    border-radius: ${({theme}: any) => theme.borderRadius}px;
    display: flex;
    flex-direction: column;
    gap: ${({theme}: any) => theme.spacing.xs}px;

    //hacer un container para el sticky
    position: sticky;
    top: ${previewHeight}px;
    z-index: 2;
    background-color: ${({theme}) => theme.colors.body};

    ${mobileMediaQuery} {
        ${({isSticky}: any) =>
                isSticky &&
                css`
                    box-shadow: 0px 4px 9px -3px rgba(0, 0, 0, 0.25);
                `}
    }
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
    const [typesSelected, setTypesSelected] = useState<any>({options: [], connector: ','});
    const [ratingsSelected, setRatingsSelected] = useState<any>({options: [], connector: ','});
    //TODO: agregar connector de exclusion
    const [statsSelected, setStatsSelected] = useState<any>({
        options: [], connector: '&', values: {
            attack: 0,
            def: 0,
            hp: 0,
        }
    });
    const [cpSelected, setCpSelected] = useState<any>({options: [], value: '', connector: ','});
    const [yearSelected, setYearSelected] = useState<any>({options: [], value: '', connector: ','});
    const [ageSelected, setAgeSelected] = useState<any>({options: [], value: '', connector: ','});
    const [shadowSelected, setShadowSelected] = useState<any>({options: [], value: '', connector: ','});
    const [connectors, setConnectors] = useState(['&', '&', '&', '&', '&', '&', '&', '&', '&']);
    const stickyActive = useStickyActive(previewHeight);

    const updateConnector = (index: number) => (connector: string) => {
        setConnectors((connectors) => {
            const updatedConnectors = [...connectors];
            updatedConnectors[index] = connector;
            return updatedConnectors;
        })
    }

    const filter = () => {
        let search = '';
        const statements = [
            buildOptionsStatement(typesSelected),
            buildOptionsStatement(ratingsSelected),
            buildStatsStatement(statsSelected),
            buildSliderStatement(cpSelected),
            buildSliderStatement(yearSelected),
            buildSliderStatement(ageSelected),
            buildSingleOptionStatement(shadowSelected)
        ]
        search = statements.map((s, i) => {
            if (!s || s === '&' || s === ',') return '';
            return `${s}${connectors[i]}`
        }).join('');
        search = StrUtils.removeLastChar(search);
        return search;
    }

    const buildSingleOptionStatement = (selected) => {
        return selected.options.length > 0 ? selected.options[0].key : '';
    }

    const buildStatsStatement = (selected) => {
        return selected.options.map((o: Filter) => `${selected.values[o.key]}${o.key}`).join(selected.connector)
    }

    const buildOptionsStatement = (selected) => {
        return selected.options.join(selected.connector)
    }

    const buildSliderStatement = (sliderSelected) => {
        return sliderSelected.options.length > 0 ? sliderSelected.value : '';
    }

    const filterComponents = [
        <FilterOptionsSection title={'Tipo'}
                              filter={typeFilter}
                              render={FilterTypeCard}
                              onChange={setTypesSelected}/>,
        <FilterOptionsSection title={'Valoración'}
                              filter={ratingFilter}
                              render={FilterRatingCard}
                              showConnectorButton={false}
                              onChange={setRatingsSelected}/>,
        <FilterStatsOptionsSection onChange={setStatsSelected}/>,
        <FilterSliderOptionsSection title={'CP'}
                                    shortcuts={cpFilter.shortcuts}
                                    filter={cpFilter}
                                    onChange={setCpSelected}
                                    render={FilterSliderCard}
                                    renderShortcut={FilterCpShortcutCard}
        />,
        <FilterSliderOptionsSection title={'Año'}
                                    shortcuts={yearFilter.shortcuts}
                                    filter={yearFilter}
                                    onChange={setYearSelected}
                                    render={FilterSliderCard}
        />,
        <FilterSliderOptionsSection title={'Edad'}
                                    shortcuts={ageFilter.shortcuts}
                                    filter={ageFilter}
                                    onChange={setAgeSelected}
                                    render={FilterSliderCard}
                                    renderShortcut={FilterAgeShortcutCard}
        />,
        <FilterSingleOptionSection title={'Oscuro'}
                                   filter={shadowFilter}
                                   onChange={setShadowSelected}
                                   image={'/assets/go/variants/shadow.png'}
        />
    ]


    return (<Container data-testid={"go-filter-builder-page"}
                       {...props}>
        <Content>
            <Preview isSticky={stickyActive}>
                <Text size={'sm'} weight={'semiBold'}>Filtro construido</Text>
                <Input value={filter()}/>
            </Preview>
            <FiltersContainer>
                {
                    filterComponents.map((component, index) => (
                        <>
                            {component}
                            {!isLastElement(filterComponents, index) && <FilterConnectorButton connector={connectors[index]} onChange={updateConnector(index)}/>}
                        </>
                    ))
                }
            </FiltersContainer>
        </Content>
    </Container>)
};
