import React, {useEffect, useState} from 'react';
import {useSearchedObservation} from "../../../groups/group.hooks";
import {Input, scrollToTop} from '@consus/react-ui';
import {useDebounceFilterObservation} from "../../../shared/hooks/useDebounceFilterObservation";

export const ObservationFilter = () => {
    const initialObservation = useSearchedObservation() as string;
    const [observation, setObservation] = useState(initialObservation as string);
    const [debounceObservation] = useDebounceFilterObservation(observation);

    useEffect(() => {
        if (!initialObservation) {
            setObservation(initialObservation);
        }
    }, [initialObservation]);

    useEffect(() => {
        scrollToTop();
    }, [debounceObservation])

    return (
        <Input value={observation} onTextChange={setObservation} placeholder={'Busca por observación...'} data-testid={"observation-filter-input"}/>
    )
};
