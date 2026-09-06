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

/**
 * Cómo se dibuja el filtro dentro de su sección.
 *
 * `toggle` es un filtro de sí/no (shiny, legendario, XXL): no tiene controles
 * propios, así que N de ellos comparten UNA tarjeta y se leen como una fila de
 * chips. Antes cada uno ocupaba su propio recuadro con título — diez recuadros
 * para diez interruptores.
 *
 * `card` es un filtro con controles adentro (una escala, tres deslizadores,
 * dieciocho tipos): necesita su propia superficie y su propio título.
 */
export type FilterLayout = 'toggle' | 'card';

export interface FilterConfig {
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
    /**
     * Bloque de la pantalla al que pertenece. El título sale de
     * `go.filter.sections.<id>`.
     *
     * Las secciones NO reordenan nada: agrupan filtros que ya venían
     * consecutivos. El orden de las claves de `FilterConfigs` es el orden en que
     * `buildFilter` concatena los términos, y el índice de cada uno es el índice
     * de su conector — reordenar cambiaría el filtro que se genera.
     */
    section: string,
    layout?: FilterLayout,
}

export interface FilterConfigs {
    [key: string]: FilterConfig;
}

/** Un bloque de la pantalla con las claves de los filtros que lo componen. */
export interface FilterSection {
    id: string;
    keys: string[];
    /** Todos sus filtros son `toggle`: la sección entera entra en una tarjeta. */
    dense: boolean;
}

/**
 * Las secciones, en el orden en que aparecen los filtros.
 *
 * Se derivan de la configuración en vez de declararse aparte para que no haya
 * dos listas que mantener sincronizadas: agregar un filtro con una `section`
 * nueva ya la crea, en el lugar que le toca.
 */
export const toFilterSections = (configs: FilterConfigs): FilterSection[] => {
    const sections: FilterSection[] = [];

    for (const key of Object.keys(configs)) {
        const config = configs[key];
        const current = sections[sections.length - 1];

        if (current?.id === config.section) {
            current.keys.push(key);
            current.dense = current.dense && config.layout === 'toggle';
            continue;
        }

        sections.push({id: config.section, keys: [key], dense: config.layout === 'toggle'});
    }

    return sections;
};

// https://niantic.helpshift.com/hc/en/6-pokemon-go/faq/1486-searching-filtering-your-pokemon-inventory/

//TODO
//distance
//defender
