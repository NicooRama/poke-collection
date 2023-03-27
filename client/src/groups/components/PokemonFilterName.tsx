/** @jsxImportSource @emotion/react */
import {useEffect, useState } from 'react';
import {useSearchedName} from "../group.hooks";
import {useDebounceFilterName} from "../../shared/hooks/useDebounceFilterName";
import {Input, scrollToTop } from '@consus/react-ui-v2';

export const PokemonFilterName = () => {
    const initialName = useSearchedName() as string;
    const [name, setName] = useState(initialName as string);
    const [debounceName] = useDebounceFilterName(name);

    useEffect(() => {
        if (!initialName) {
            setName(initialName);
        }
    }, [initialName]);

    useEffect(() => {
        scrollToTop();
    }, [debounceName])

    return (
        <Input value={name} onTextChange={setName} placeholder={'Busca por nombre...'} data-testid={"name-filter-input"}/>
    )
};
