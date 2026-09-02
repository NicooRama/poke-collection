
import {SearchContainer, VariantsContainer} from "./homePaye.layout";
import {Checkbox} from '@consus/react-ui';
import {PokemonFilterName} from "../../groups/components/PokemonFilterName";
import {useFiltersSelected} from "../../groups/group.hooks";
import {useQueryParams} from "../../core/router.hooks";
import { useNavigate } from 'react-router-dom';
import {queryParamsObjectToString} from "../../utils/router.utils";
import {StatusFilter} from "../../core/components/StatusFilter/StatusFilter";

export const FiltersPanel = () => {
    const {
        status,
        original,
        vintage,
        bootleg,
        box
    } = useFiltersSelected();

    const navigate = useNavigate();
    const queryParams = useQueryParams();

    const changeFilter = (value: any, field: string) =>  {
        const updatedQueryParams = {...queryParams};
        if(value) {
            updatedQueryParams[field] = value;
        } else {
            delete updatedQueryParams[field];
        }
        navigate({
            search: queryParamsObjectToString(updatedQueryParams)
        });
    }

    const changeCheckboxFilter = (field: string) => {
        return (value: boolean) => {
            changeFilter(value, field);
        }
    }

    return (<SearchContainer>
        <PokemonFilterName />
        <VariantsContainer>
            <Checkbox onChange={changeCheckboxFilter('original')} checked={original}>Es original</Checkbox>
            <Checkbox onChange={changeCheckboxFilter('vintage')} checked={vintage}>Es vintage</Checkbox>
            <Checkbox onChange={changeCheckboxFilter('bootleg')} checked={bootleg}>Es bootleg</Checkbox>
            <Checkbox onChange={changeCheckboxFilter('box')} checked={box}>Con caja</Checkbox>
        </VariantsContainer>
        <StatusFilter />
    </SearchContainer>)
};
