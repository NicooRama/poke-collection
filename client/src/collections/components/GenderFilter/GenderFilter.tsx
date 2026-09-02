import { Checkbox } from '@consus/react-ui';
import { useNavigate } from "react-router-dom";
import { useQueryParams } from '../../../core/router.hooks';
import { useHasFemaleVariant } from '../../../groups/group.hooks';
import { queryParamsObjectToString } from '../../../utils/router.utils';

export interface GenderFilterProps {
    "data-testid"?: string;
}

export const GenderFilter = ({}:GenderFilterProps) => {
    const hasFemaleVariant = useHasFemaleVariant();
    const queryParams = useQueryParams();
    const navigate = useNavigate();

    const handleChange = (value: boolean) => {
        const key = 'hasFemaleVariant'
        const updatedQueryParams = {...queryParams};
        if(value) {
            updatedQueryParams[key] = 'true';
        } else {
            delete updatedQueryParams[key];
        }
        navigate({
            search: queryParamsObjectToString(updatedQueryParams)
        }, {replace: true});
    }

    return (<Checkbox checked={hasFemaleVariant} onChange={handleChange}>
        Tiene variante femenina
    </Checkbox>)
};
