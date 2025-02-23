
import {useParams} from "react-router-dom";
import {useMonthEvent, useSaveMonthEvent, useUpdateMonthEvent } from "./monthEvent.hooks";
import { MonthEventForm} from "./components/MonthEventForm/MonthEventForm";
import { MonthEventFormSkeleton} from "./components/MonthEventForm/MonthEventFormSkeleton";
import {Container, SkeletonLoader} from '@consus/react-ui';
import {useAllPokemons} from "../../../pokes/pokemon.hooks";

interface Props {
    editMode?: boolean
}

export const MonthEventFormPage = ({editMode = false}: Props) => {
    const {id} = useParams<{id: string}>();
    const [monthEvent, isLoading] = useMonthEvent(id);
    const [saveMonthEvent] = useSaveMonthEvent();
    const [updateMonthEvent] = useUpdateMonthEvent();
    const [pokemons, loading] = useAllPokemons();

    const handleSubmit = async (values: any) => {
        if(editMode) {
            await updateMonthEvent(values);
        } else {
            await saveMonthEvent(values);
        }
    }

    return (<Container>
        <SkeletonLoader loading={isLoading} skeleton={<MonthEventFormSkeleton />}>
            <MonthEventForm pokemons={pokemons}
                            monthEvent={editMode ? monthEvent : undefined}
                            onSubmit={handleSubmit}/>
        </SkeletonLoader>
    </Container>)
};
