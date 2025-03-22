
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
    const [monthEvent, loadingMonthEvent] = useMonthEvent(id);
    const [saveMonthEvent] = useSaveMonthEvent();
    const [updateMonthEvent] = useUpdateMonthEvent();
    const [pokemons, loadingPokemons] = useAllPokemons();

    const handleSubmit = async (values: any) => {
        if(editMode) {
            await updateMonthEvent({_id: monthEvent._id, ...values});
        } else {
            await saveMonthEvent(values);
        }
    }

    const loading = loadingMonthEvent || loadingPokemons;
    console.log(pokemons)

    return (<Container>
        <SkeletonLoader loading={loading} skeleton={<MonthEventFormSkeleton />}>
            <MonthEventForm pokemons={pokemons}
                            monthEvent={editMode ? monthEvent : undefined}
                            onSubmit={handleSubmit}/>
        </SkeletonLoader>
    </Container>)
};
