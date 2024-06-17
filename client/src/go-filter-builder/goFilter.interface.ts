export interface FilterRange {
    start: number;
    end: number;
    step?: number;
    dots?: boolean;
    marks?: number[];
    defaultValue: [number, number];
}

export interface FilterShortcut {
    id: string,
    key: string,
    label: string,
    value: string
}

export interface Filter {
    id: string;
    name: string;
    key: string;
    value?: string;
    range?: FilterRange
    options?: FilterOption[];
    shortcuts?: FilterShortcut[]
}

export type FilterOption = {
    id: string,
    value: string,
    label: any,
    negated?: boolean;
} | Filter;

export interface FilterConfigs {
    [key: string]: {
        filter: Filter,
        initialState: {
            options: any[],
            connector: string,
            value?: any;
            negated?: boolean;
        }
        component: React.ComponentType<any>,
        componentProps: any,
        buildValue: (value: any) => string,
    };
}


// https://niantic.helpshift.com/hc/en/6-pokemon-go/faq/1486-searching-filtering-your-pokemon-inventory/

//TODO
//distance
//defender
