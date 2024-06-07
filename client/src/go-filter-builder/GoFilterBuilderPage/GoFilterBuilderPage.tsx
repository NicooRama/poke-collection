import React, {useState} from 'react';


import styled, {css} from 'styled-components';
import {Container, IconButton, Input, Text} from "@consus/react-ui";
import {
    ageFilter, buddyLevelFilter,
    cpFilter, eventFilter, evolveNewFilter,
    legendaryFilter, megaLevelFilter, mythicalFilter, purifiedFilter,
    ratingFilter,
    shadowFilter,
    shinyFilter, statsFilter,
    typeFilter, ultraBeastFilter, xxlFilter, xxsFilter,
    yearFilter
} from "../goFilter.constants";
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
import {
    buildOptionsStatement,
    buildSingleOptionStatement,
    buildSliderStatement,
    buildStatsStatement
} from "../goFilter.builders";
import {faCopy} from '@fortawesome/free-regular-svg-icons';
import {toast} from 'react-toastify';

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

const filtersConfig = {
    types: {
        filter: typeFilter,
        component: FilterOptionsSection,
        componentProps: {
            render: FilterTypeCard,
        },
        buildValue: buildOptionsStatement,
    },
    ratings: {
        filter: ratingFilter,
        component: FilterOptionsSection,
        componentProps: {
            render: FilterRatingCard,
            showConnectorButton: true,
        },
        buildValue: buildOptionsStatement,
    },
    stats: {
        filter: statsFilter,
        component: FilterStatsOptionsSection,
        buildValue: buildStatsStatement,
    },
    cp: {
        filter: cpFilter,
        component: FilterSliderOptionsSection,
        componentProps: {
            render: FilterSliderCard,
            renderShortcut: FilterCpShortcutCard,
            shortcuts: cpFilter.shortcuts
        },
        buildValue: buildSliderStatement,
    },
    year: {
        filter: yearFilter,
        component: FilterSliderOptionsSection,
        componentProps: {
            shortcuts: yearFilter.shortcuts,
            render: FilterSliderCard,
        },
        buildValue: buildSliderStatement,
    },
    age: {
        filter: ageFilter,
        component: FilterSliderOptionsSection,
        componentProps: {
            shortcuts: ageFilter.shortcuts,
            render: FilterSliderCard,
            renderShortcut: FilterAgeShortcutCard,
        },
        buildValue: buildSliderStatement,
    },
    shadow: {
        filter: shadowFilter,
        component: FilterSingleOptionSection,
        componentProps: {
            image: '/poke-collection/assets/go/variants/shadow.png',
        },
        buildValue: buildSingleOptionStatement,
    },
    shiny: {
        filter: shinyFilter,
        component: FilterSingleOptionSection,
        componentProps: {
            image: '/poke-collection/assets/go/variants/shiny.png',
        },
        buildValue: buildSingleOptionStatement,
    },
    purified: {
        filter: purifiedFilter,
        component: FilterSingleOptionSection,
        componentProps: {
            image: '/poke-collection/assets/go/variants/purified.png',
        },
        buildValue: buildSingleOptionStatement,
    },
    legendary: {
        filter: legendaryFilter,
        component: FilterSingleOptionSection,
        componentProps: {
            image: '/poke-collection/assets/go/rare/legendary.png',
            isBlankImage: true,
        },
        buildValue: buildSingleOptionStatement,
    },
    mythical: {
        filter: mythicalFilter,
        component: FilterSingleOptionSection,
        componentProps: {
            image: '/poke-collection/assets/go/rare/mythical.png',
            isBlankImage: true,
        },
        buildValue: buildSingleOptionStatement,
    },
    ultraBeast: {
        filter: ultraBeastFilter,
        component: FilterSingleOptionSection,
        componentProps: {
            image: '/poke-collection/assets/go/rare/ultraBeast.png',
        },
        buildValue: buildSingleOptionStatement,
    },
    xxs: {
        filter: xxsFilter,
        component: FilterSingleOptionSection,
        componentProps: {
            image: '/poke-collection/assets/go/size/xxs.png',
        },
        buildValue: buildSingleOptionStatement,
    },
    xxl: {
        filter: xxlFilter,
        component: FilterSingleOptionSection,
        componentProps: {
            image: '/poke-collection/assets/go/size/xxl.png',
        },
        buildValue: buildSingleOptionStatement,
    },
    event: {
        filter: eventFilter,
        component: FilterSingleOptionSection,
        componentProps: {
            image: '/poke-collection/assets/go/others/event.png',
            isBlankImage: true,
        },
        buildValue: buildSingleOptionStatement,
    },
    evolveNew: {
        filter: evolveNewFilter,
        component: FilterSingleOptionSection,
        componentProps: {
            image: '/poke-collection/assets/go/others/evolveNew.png',
            isBlankImage: true,
        },
        buildValue: buildSingleOptionStatement,
    },
    megaLevel: {
        filter: megaLevelFilter,
        component: FilterSliderOptionsSection,
        componentProps: {
            shortcuts: megaLevelFilter.shortcuts,
            render: FilterSliderCard,
        },
        buildValue: buildSliderStatement,
    },
    buddyLevel: {
        filter: buddyLevelFilter,
        component: FilterSliderOptionsSection,
        componentProps: {
            shortcuts: buddyLevelFilter.shortcuts,
            render: FilterSliderCard,
        },
        buildValue: buildSliderStatement,
    },
}

export const GoFilterBuilderPage = ({...props}: GoFilterBuilderPageProps) => {
    const [filtersSelected, setFiltersSelected] = useState({
        types: {options: [], connector: ','},
        ratings: {options: [], connector: ','},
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
