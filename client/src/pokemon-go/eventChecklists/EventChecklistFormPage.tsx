
import {useParams} from "react-router-dom";
import {useEventChecklist, useSaveEventChecklist, useUpdateEventChecklist } from "./eventChecklist.hooks";
import { EventChecklistForm} from "./components/EventChecklistForm/EventChecklistForm";
import { EventChecklistFormSkeleton} from "./components/EventChecklistForm/EventChecklistFormSkeleton";
import {Container, SkeletonLoader} from '@consus/react-ui';

interface Props {
    editMode?: boolean
}

export const EventChecklistFormPage = ({editMode = false}: Props) => {
    const {id} = useParams<{id: string}>();
    const [eventChecklist, isLoading] = useEventChecklist(id);
    const [saveEventChecklist] = useSaveEventChecklist();
    const [updateEventChecklist] = useUpdateEventChecklist();

    const handleSubmit = async (values: any) => {
        if(editMode) {
            await updateEventChecklist(values);
        } else {
            await saveEventChecklist(values);
        }
    }

    return (<Container>
        <SkeletonLoader loading={isLoading} skeleton={<EventChecklistFormSkeleton />}>
            <EventChecklistForm eventChecklist={editMode ? eventChecklist : undefined} onSubmit={handleSubmit}/>
        </SkeletonLoader>
    </Container>)
};
