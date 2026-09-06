import React from 'react';
import {Container} from "../../../../../lib/@consus/react-ui/legacy";

import {EventChecklistForm} from "../EventChecklistForm/EventChecklistForm";
import {useAllPokemons} from "../../../../../pokes/pokemon.hooks";
import {useEventChecklist, useSaveEventChecklist, useUpdateEventChecklist} from "../../eventChecklist.hooks";
import { useParams } from 'react-router-dom';

export interface EventChecklistFormPageProps {
    "data-testid"?: string;
}

export const EventChecklistFormPage = ({...props}:EventChecklistFormPageProps) => {
    const {id = ''} = useParams<{id: string }>();
    const [eventChecklist, loadingChecklist] = useEventChecklist(id);
    const [saveEventChecklist] = useSaveEventChecklist();
    const [updateEventChecklist] = useUpdateEventChecklist();
    const [pokemons, loading] = useAllPokemons();

    if(loading || loadingChecklist) {
        return "Loading...";
    }

    const handleSubmit = async (values) => {
        if(id) {
            await updateEventChecklist({...values, _id: id});
        } else {
            await saveEventChecklist(values);
        }
    }

    return (<Container data-testid={"event-checklist-form-page"}
        {...props}>
        <EventChecklistForm pokemons={pokemons} eventChecklist={eventChecklist} onSubmit={handleSubmit} />
    </Container>)
};
