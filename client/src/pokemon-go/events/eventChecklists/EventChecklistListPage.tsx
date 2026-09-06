import {useEventChecklists} from "./eventChecklist.hooks";
import {EventChecklist} from "./eventChecklist.interface";
import {NewEntityCard, SkeletonLoader} from "@consus/react-ui";
import {Container} from "../../../lib/@consus/react-ui/legacy";
import {history} from "../../../shared/history";
import {ListCardsContainer} from "../../../core/components/ListCardsContainer/ListCardsContainer";
import { EventChecklistCard } from "../components/EventChecklistCard/EventChecklistCard";

export const EventChecklistListPage = () => {
    const [eventChecklists, loadingEventChecklists] = useEventChecklists();
    const loading = loadingEventChecklists;

    return (<Container>
        <ListCardsContainer>
            <SkeletonLoader loading={loading} skeleton={<div/>}>
                {
                    eventChecklists.map((eventChecklist: EventChecklist) => (
                        <EventChecklistCard key={eventChecklist.name} eventChecklist={eventChecklist}
                                      detailsUrl={`/go/event-checklist/${eventChecklist._id}`}
                                      editUrl={`/go/event-checklist/${eventChecklist._id}/editar`}/>
                    ))

                }
            </SkeletonLoader>
            <NewEntityCard description={'Crear nueva lista'} onClick={() => history.push(`/go/event-checklist/nuevo`)}/>
        </ListCardsContainer>
    </Container>)
};
