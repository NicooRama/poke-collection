export interface FilterRange {
    start: number;
    end: number;
    step?: number;
    dots?: boolean;
    marks?: number[];
    defaultValue: [number, number];
}

export interface FilterShortcut {
    key: string,
    label: string,
    value: string
}

export interface Filter {
    name: string;
    key: string;
    value?: string;
    range?: FilterRange
    options?: FilterOption[];
    shortcuts?: FilterShortcut[]
}

export type FilterOption = {
    value: string,
    label: any,
    negated?: boolean;
} | Filter;

export type SelectedFilter = Filter & {
    selected: string | FilterRange
}

export type CustomFilter = SelectedFilter[];

export const typeFilter: Filter = {
    name: 'Tipo',
    key: 'type',
    options: [
        {value: 'normal', label: 'Normal', negated: false},
        {value: 'fighting', label: 'Lucha',negated: false},
        {value: 'flying', label: 'Volador', negated: false},
        {value: 'poison', label: 'Veneno', negated: false},
        {value: 'ground', label: 'Tierra', negated: false},
        {value: 'rock', label: 'Roca', negated: false},
        {value: 'bug', label: 'Bicho', negated: false},
        {value: 'ghost', label: 'Fantasma', negated: false},
        {value: 'steel', label: 'Acero', negated: false},
        {value: 'fire', label: 'Fuego', negated: false},
        {value: 'water', label: 'Agua', negated: false},
        {value: 'grass', label: 'Planta', negated: false},
        {value: 'electric', label: 'Electrico', negated: false},
        {value: 'psychic', label: 'Psiquico', negated: false},
        {value: 'ice', label: 'Hielo', negated: false},
        {value: 'dragon', label: 'Dragon', negated: false},
        {value: 'dark', label: 'Oscuro', negated: false},
        {value: 'fairy', label: 'Hada', negated: false},
    ]
}

export const shadowFilter: Filter = {
    name: 'Oscuro',
    key: 'shadow',
}

export const shinyFilter: Filter = {
    name: 'Shiny',
    key: 'shiny',
}

export const luckyFilter: Filter = {
    name: 'Suerte',
    key: 'lucky',
}

export const purifiedFilter: Filter = {
    name: 'Purificado',
    key: 'purified',
}

export const legendaryFilter: Filter = {
    name: 'Legendario',
    key: 'legendary',
}

export const mythicalFilter: Filter = {
    name: 'Mítico',
    key: 'mythical',
}

export const ultraBeastFilter: Filter = {
    name: 'Ultra ente',
    key: 'ultra beasts',
}


export const xxsFilter: Filter = {
    name: 'XXS',
    key: 'xxs',
}

export const xxlFilter: Filter = {
    name: 'XXL',
    key: 'xxl',
}

export const eventFilter: Filter = {
    name: 'De evento',
    key: 'event',
}

export const evolveNewFilter: Filter = {
    name: 'Evolución no registrada',
    key: 'evolvenew',
}

export const ratingFilter: Filter = {
    name: 'Valoración',
    key: 'rating',
    options: [
        {value: '0*', label: '0*'},
        {value: '1*', label: '1*'},
        {value: '2*', label: '2*'},
        {value: '3*', label: '3*'},
        {value: '4*', label: '4*'},
    ]
}

export const cpFilter: Filter = {
    name: 'CP',
    key: 'cp',
    range: {
        start: 0,
        defaultValue: [0, 0],
        marks: [500, 1500, 2500],
        end: 8000,
    },
    shortcuts: [
        {key: 'small', label: 'Small', value: '0-500'},
        {key: 'great', label: 'Great', value: '0-1500'},
        {key: 'ultra', label: 'Ultra', value: '0-2500'},
        {key: 'master', label: 'Master', value: '0-8000'},
    ]
}

export const megaLevelFilter: Filter = {
    name: 'Mega evolución',
    key: 'mega',
    range: {
        start: 1,
        defaultValue: [1, 1],
        marks: [1, 2, 3],
        end: 3,
    },
    shortcuts: [
    ]
}

export const buddyLevelFilter: Filter = {
    name: 'Nivel de compañero',
    key: 'buddy',
    range: {
        start: 1,
        defaultValue: [1, 1],
        marks: [1, 2, 3, 4, 5],
        end: 5,
    },
    shortcuts: [
    ]
}

export const ageFilter: Filter = {
    name: 'Edad',
    key: 'age',
    range: {
        defaultValue: [0, 0],
        start: 0,
        marks: [0, 30, 90, 180, 365],
        end: 365,
    },
    shortcuts: [
        {key: 'today', label: 'Hoy', value: '0'},
        {key: 'catch', label: 'Para catch cup', value: '0-90'},
    ]
}

export const yearFilter: Filter = {
    name: 'Año',
    key: 'year',
    range: {
        defaultValue: [2016,2016],
        start: 2016,
        marks: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
        end: new Date().getFullYear(),
    }
}

export const statsFilter: Filter = {
    name: 'Estadisticas',
    key: 'stats',
    options: [
        {
            key: 'attack', name: 'ATK', range: {
                start: 0,
                end: 4,
                step: 1,
                dots: false,
                marks: [0, 1, 2, 3, 4],
                defaultValue: [0, 0],
            }
        },
        {
            key: 'defense', name: 'DEF', range: {
                start: 0,
                end: 4,
                step: 1,
                dots: false,
                marks: [0, 1, 2, 3, 4],
                defaultValue: [0, 0],
            }
        },
        {
            key: 'hp', name: 'HP', range: {
                start: 0,
                end: 4,
                step: 1,
                dots: false,
                marks: [0, 1, 2, 3, 4],
                defaultValue: [0, 0],
            }
        },
    ]
}

// https://niantic.helpshift.com/hc/en/6-pokemon-go/faq/1486-searching-filtering-your-pokemon-inventory/

//TODO
//distance
//defender
