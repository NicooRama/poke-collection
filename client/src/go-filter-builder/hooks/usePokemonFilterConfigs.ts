import {useTranslation} from "react-i18next";
import {Filter, FilterConfigs, FilterShortcut} from "../goFilter.interface";
import {TFunction} from "i18next";
import {StrUtils} from "@consus/js-utils";
import {FilterOptionsSection} from "../sections/FilterOptionsSection/FilterOptionsSection";
import {
    buildOptionsStatement,
    buildSingleOptionStatement,
    buildSliderStatement,
    buildStatsStatement, createOptionWithLabel, createOptionWithNameAndKey, createShortcut
} from "../goFilter.builders";
import {FilterStatsOptionsSection} from "../sections/FilterStatsOptionsSection/FilterStatsOptionsSection";
import {FilterSliderOptionsSection} from "../sections/FilterSliderOptionsSection/FilterSliderOptionsSection";
import {FilterSingleOptionSection} from "../sections/FilterSingleOptionSection/FilterSingleOptionSection";

const createRatingFilter = (t: TFunction): Filter => {
    return {
        name: t('go.filter.rating.name'),
        key: t('go.filter.rating.key'),
        id: 'rating',
        options: [
            createOptionWithLabel(t, 'go.filter.rating.options', '0'),
            createOptionWithLabel(t, 'go.filter.rating.options', '1'),
            createOptionWithLabel(t, 'go.filter.rating.options', '2'),
            createOptionWithLabel(t, 'go.filter.rating.options', '3'),
            createOptionWithLabel(t, 'go.filter.rating.options', '4'),
        ]
    }

}

const createTypeFilter = (t: TFunction): Filter => {
    return {
        name: t('go.filter.type.name'),
        key: t('go.filter.type.key'),
        id: 'type',
        options: [
            createOptionWithLabel(t, 'go.filter.type.options', 'normal'),
            createOptionWithLabel(t, 'go.filter.type.options', 'fighting'),
            createOptionWithLabel(t, 'go.filter.type.options', 'flying'),
            createOptionWithLabel(t, 'go.filter.type.options', 'poison'),
            createOptionWithLabel(t, 'go.filter.type.options', 'ground'),
            createOptionWithLabel(t, 'go.filter.type.options', 'rock'),
            createOptionWithLabel(t, 'go.filter.type.options', 'bug'),
            createOptionWithLabel(t, 'go.filter.type.options', 'ghost'),
            createOptionWithLabel(t, 'go.filter.type.options', 'steel'),
            createOptionWithLabel(t, 'go.filter.type.options', 'fire'),
            createOptionWithLabel(t, 'go.filter.type.options', 'water'),
            createOptionWithLabel(t, 'go.filter.type.options', 'grass'),
            createOptionWithLabel(t, 'go.filter.type.options', 'electric'),
            createOptionWithLabel(t, 'go.filter.type.options', 'psychic'),
            createOptionWithLabel(t, 'go.filter.type.options', 'ice'),
            createOptionWithLabel(t, 'go.filter.type.options', 'dragon'),
            createOptionWithLabel(t, 'go.filter.type.options', 'dark'),
            createOptionWithLabel(t, 'go.filter.type.options', 'fairy'),
        ]
    }
}

const createStatsFilter = (t: TFunction): Filter => {
    const range = {
        start: 0,
        end: 4,
        step: 1,
        dots: false,
        marks: [0, 1, 2, 3, 4],
        defaultValue: [0, 0],
    }

    return {
        name: t('go.filter.stats.name'),
        key: t('go.filter.stats.key'),
        id: 'stats',
        options: [
            createOptionWithNameAndKey(t, 'go.filter.stats.options', 'atk', {range}),
            createOptionWithNameAndKey(t, 'go.filter.stats.options', 'def', {range}),
            createOptionWithNameAndKey(t, 'go.filter.stats.options', 'hp', {range}),
        ]
    }
}

const createCpFilter = (t: TFunction): Filter => {
    return {
        name: t('go.filter.cp.name'),
        key: t('go.filter.cp.key'),
        id: 'cp',
        range: {
            start: 0,
            defaultValue: [0, 0],
            marks: [500, 1500, 2500],
            end: 8000,
        },
        shortcuts: [
            createShortcut(t, 'go.filter.cp.shortcuts', 'small', {value: '0-500'}),
            createShortcut(t, 'go.filter.cp.shortcuts', 'great', {value: '0-1500'}),
            createShortcut(t, 'go.filter.cp.shortcuts', 'ultra', {value: '0-2500'}),
            createShortcut(t, 'go.filter.cp.shortcuts', 'master', {value: '0-8000'}),
        ]
    }
};

const createYearFilter = (t: TFunction): Filter => {
    return {
        name: t('go.filter.year.name'),
        key: t('go.filter.year.key'),
        id: 'year',
        range: {
            defaultValue: [2016,2016],
            start: 2016,
            marks: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
            end: new Date().getFullYear(),
        }
    }
}

const createAgeFilter = (t: TFunction): Filter => {
    return {
        name: t('go.filter.age.name'),
        key: t('go.filter.age.key'),
        id: 'age',
        range: {
            defaultValue: [0, 0],
            start: 0,
            marks: [0, 30, 90, 180, 365],
            end: 365,
        },
        shortcuts: [
            createShortcut(t, 'go.filter.age.shortcuts', 'today', {value: 0}),
            createShortcut(t, 'go.filter.age.shortcuts', 'catch', {value: 180}),
        ]
    }
}

const createShadowFilter = (t: TFunction): Filter => {
    return {
        name: t('go.filter.shadow.name'),
        key: t('go.filter.shadow.key'),
        id: 'shadow',
    }
}

const createShinyFilter = (t: TFunction): Filter => {
    return {
        name: t('go.filter.shiny.name'),
        key: t('go.filter.shiny.key'),
        id: 'shiny',
    }
}

const createPurifiedFilter = (t: TFunction): Filter => {
    return {
        name: t('go.filter.purified.name'),
        key: t('go.filter.purified.key'),
        id: 'purified',
    }
};

const createLegendaryFilter = (t: TFunction): Filter => {
    return {
        name: t('go.filter.legendary.name'),
        key: t('go.filter.legendary.key'),
        id: 'legendary',
    }
}

const createMythicalFilter = (t: TFunction): Filter => {
    return {
        name: t('go.filter.mythical.name'),
        key: t('go.filter.mythical.key'),
        id: 'mythical',
    }
}

const createUltraBeastFilter = (t: TFunction): Filter => {
    return {
        name: t('go.filter.ultraBeast.name'),
        key: t('go.filter.ultraBeast.key'),
        id: 'ultraBeast',
    }
}

const createXxsFilter = (t: TFunction): Filter => {
    return {
        name: t('go.filter.xxs.name'),
        key: t('go.filter.xxs.key'),
        id: 'xxs',
    }
};

const createXxlFilter = (t: TFunction): Filter => {
    return {
        name: t('go.filter.xxl.name'),
        key: t('go.filter.xxl.key'),
        id: 'xxl',
    }
}

const createEventFilter = (t: TFunction): Filter => {
    return {
        name: t('go.filter.event.name'),
        key: t('go.filter.event.key'),
        id: 'event',
    }
}

const createEvolveNewFilter = (t: TFunction): Filter => {
    return {
        name: t('go.filter.evolveNew.name'),
        key: t('go.filter.evolveNew.key'),
        id: 'evolveNew',
    }
}

const createMegaFilter = (t: TFunction): Filter => {
    return {
        name: t('go.filter.mega.name'),
        key: t('go.filter.mega.key'),
        id: 'mega',
        range: {
            start: 1,
            defaultValue: [1, 1],
            marks: [1, 2, 3],
            end: 3,
        },
        shortcuts: [
        ]
    }
};

const createBuddyFilter = (t: TFunction): Filter => {
    return {
        name: t('go.filter.buddy.name'),
        key: t('go.filter.buddy.key'),
        id: 'buddy',
        range: {
            start: 0,
            defaultValue: [0, 0],
            marks: [0, 1, 2, 3, 4, 5],
            end: 5,
        },
        shortcuts: [
        ]
    }
}

export const usePokemonFilterConfigs = (): FilterConfigs => {
    const {t} = useTranslation();

    const type = {
        section: 'combat',
        layout: 'card' as const,
        filter: createTypeFilter(t),
        initialState: {options: [], connector: ','},
        component: FilterOptionsSection,
        componentProps: {
            imageFor: (option: any) => `/poke-collection/assets/go/types/${option.id}.png`,
        },
        buildValue: buildOptionsStatement,
    }

    const rating = {
        section: 'combat',
        layout: 'card' as const,
        filter: createRatingFilter(t),
        initialState: {options: [], connector: ','},
        component: FilterOptionsSection,
        componentProps: {
            // El valor lleva el sufijo que espera el juego (`3*`); el archivo es `3.png`.
            imageFor: (option: any) => `/poke-collection/assets/go/rating/${StrUtils.removeLastChar(option.value)}.png`,
            showConnectorButton: true,
        },
        buildValue: buildOptionsStatement,
    }

    const stats = {
        section: 'combat',
        layout: 'card' as const,
        filter: createStatsFilter(t),
        initialState: {options: [], connector: '&', values: {attack: 0, defense: 0, hp: 0}},
        component: FilterStatsOptionsSection,
        componentProps: {},
        buildValue: buildStatsStatement,
    }

    const cpFilter = createCpFilter(t);

    const cp = {
        section: 'combat',
        layout: 'card' as const,
        filter: cpFilter,
        initialState: {options: [], value: '', connector: ',', negated: false},
        component: FilterSliderOptionsSection,
        componentProps: {
            shortcuts: cpFilter.shortcuts,
            shortcutImageFor: (shortcut: FilterShortcut) => `/poke-collection/assets/go/pvp/${shortcut.id}.png`,
        },
        buildValue: buildSliderStatement,
    };

    const yearFilter =  createYearFilter(t);

    const year = {
        section: 'caught',
        layout: 'card' as const,
        filter: yearFilter,
        initialState: {options: [], value: '', connector: ',', negated: false},
        component: FilterSliderOptionsSection,
        componentProps: {
            shortcuts: yearFilter.shortcuts,
        },
        buildValue: buildSliderStatement,
    }

    const ageFilter = createAgeFilter(t);

    const age = {
        section: 'caught',
        layout: 'card' as const,
        filter: ageFilter,
        initialState: {options: [], value: '', connector: ',', negated: false},
        component: FilterSliderOptionsSection,
        componentProps: {
            shortcuts: ageFilter.shortcuts,
            shortcutImageFor: (shortcut: FilterShortcut) => `/poke-collection/assets/go/age/${shortcut.key}.png`,
        },
        buildValue: buildSliderStatement,
    }

    const shadow = {
        section: 'variants',
        layout: 'toggle' as const,
        filter: createShadowFilter(t),
        initialState: {options: [], value: '', connector: ',', negated: false},
        component: FilterSingleOptionSection,
        componentProps: {
            image: '/poke-collection/assets/go/variants/shadow.png',
        },
        buildValue: buildSingleOptionStatement,
    }

    const shiny = {
        section: 'variants',
        layout: 'toggle' as const,
        filter: createShinyFilter(t),
        initialState: {options: [], value: '', connector: ',', negated: false},
        component: FilterSingleOptionSection,
        componentProps: {
            image: '/poke-collection/assets/go/variants/shiny.png',
        },
        buildValue: buildSingleOptionStatement,
    }

    const purified = {
        section: 'variants',
        layout: 'toggle' as const,
        filter: createPurifiedFilter(t),
        initialState: {options: [], value: '', connector: ',', negated: false},
        component: FilterSingleOptionSection,
        componentProps: {
            image: '/poke-collection/assets/go/variants/purified.png',
        },
        buildValue: buildSingleOptionStatement,
    }

    const legendary = {
        section: 'rarity',
        layout: 'toggle' as const,
        filter: createLegendaryFilter(t),
        initialState: {options: [], value: '', connector: ',', negated: false},
        component: FilterSingleOptionSection,
        componentProps: {
            image: '/poke-collection/assets/go/rare/legendary.png',
            isBlankImage: true,
        },
        buildValue: buildSingleOptionStatement,
    }

    const mythical = {
        section: 'rarity',
        layout: 'toggle' as const,
        filter: createMythicalFilter(t),
        initialState: {options: [], value: '', connector: ',', negated: false},
        component: FilterSingleOptionSection,
        componentProps: {
            image: '/poke-collection/assets/go/rare/mythical.png',
            isBlankImage: true,
        },
        buildValue: buildSingleOptionStatement,
    }

    const ultraBeast = {
        section: 'rarity',
        layout: 'toggle' as const,
        filter: createUltraBeastFilter(t),
        initialState: {options: [], value: '', connector: ',', negated: false},
        component: FilterSingleOptionSection,
        componentProps: {
            image: '/poke-collection/assets/go/rare/ultraBeast.png',
        },
        buildValue: buildSingleOptionStatement,
    }

    const xxs = {
        section: 'size',
        layout: 'toggle' as const,
        filter: createXxsFilter(t),
        initialState: {options: [], value: '', connector: ',', negated: false},
        component: FilterSingleOptionSection,
        componentProps: {
            image: '/poke-collection/assets/go/size/xxs.png',
        },
        buildValue: buildSingleOptionStatement,
    }

    const xxl = {
        section: 'size',
        layout: 'toggle' as const,
        filter: createXxlFilter(t),
        initialState: {options: [], value: '', connector: ',', negated: false},
        component: FilterSingleOptionSection,
        componentProps: {
            image: '/poke-collection/assets/go/size/xxl.png',
        },
        buildValue: buildSingleOptionStatement,
    }

    const event = {
        section: 'others',
        layout: 'toggle' as const,
        filter: createEventFilter(t),
        initialState: {options: [], value: '', connector: ',', negated: false},
        component: FilterSingleOptionSection,
        componentProps: {
            image: '/poke-collection/assets/go/others/event.png',
            isBlankImage: true,
        },
        buildValue: buildSingleOptionStatement,
    }

    const evolveNew = {
        section: 'others',
        layout: 'toggle' as const,
        filter: createEvolveNewFilter(t),
        initialState: {options: [], value: '', connector: ',', negated: false},
        component: FilterSingleOptionSection,
        componentProps: {
            image: '/poke-collection/assets/go/others/evolveNew.png',
            isBlankImage: true,
        },
        buildValue: buildSingleOptionStatement,
    }
    const megaLevel = {
        section: 'levels',
        layout: 'card' as const,
        filter: createMegaFilter(t),
        initialState: {options: [], value: '', connector: ',', negated: false},
        component: FilterSliderOptionsSection,
        componentProps: {},
        buildValue: buildSliderStatement,
    }

    const buddyLevel = {
        section: 'levels',
        layout: 'card' as const,
        filter: createBuddyFilter(t),
        initialState: {options: [], value: '', connector: ',', negated: false},
        component: FilterSliderOptionsSection,
        componentProps: {},
        buildValue: buildSliderStatement,
    }

    return {
        type,
        rating,
        stats,
        cp,
        year,
        age,
        shadow,
        shiny,
        purified,
        legendary,
        mythical,
        ultraBeast,
        xxs,
        xxl,
        event,
        evolveNew,
        megaLevel,
        buddyLevel,
    }
}
