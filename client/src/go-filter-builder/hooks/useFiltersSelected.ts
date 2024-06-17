import {useState} from "react";
import {FilterConfigs} from "../goFilter.interface";

export const useFiltersSelected = (filtersConfig: FilterConfigs) => {
    const [filtersSelected, setFiltersSelected] = useState(
        Object.keys(filtersConfig).reduce((acc, key) => {
            return {
                ...acc,
                [key]: filtersConfig[key].initialState
            }
        }, {})
    );

    const handleFilterChange = (key: string) => (selected) => {
        return setFiltersSelected((filtersSelected) => {
            return {
                ...filtersSelected,
                [key]: selected
            }
        })
    }

    return {filtersSelected, handleFilterChange};
}
