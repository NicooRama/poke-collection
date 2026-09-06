import {useState} from "react";
import {FilterConfigs} from "../goFilter.interface";

const initialState = (filtersConfig: FilterConfigs) =>
    Object.keys(filtersConfig).reduce((acc, key) => {
        acc[key] = filtersConfig[key].initialState;
        return acc;
    }, {} as Record<string, any>);

/** Lo elegido en cada filtro, con la clave de la configuración como índice. */
export const useFiltersSelected = (filtersConfig: FilterConfigs) => {
    const [filtersSelected, setFiltersSelected] = useState(() => initialState(filtersConfig));

    const handleFilterChange = (key: string) => (selected: any) =>
        setFiltersSelected((current) => ({...current, [key]: selected}));

    /**
     * Vuelve todo a cero.
     *
     * No alcanza con esto: cada sección guarda ADEMÁS su propio estado interno,
     * así que quien llame tiene que remontarlas (`key` con un token que cambia).
     * Ver `FilterBuilderPage`.
     */
    const resetFilters = () => setFiltersSelected(initialState(filtersConfig));

    return {filtersSelected, handleFilterChange, resetFilters};
};
