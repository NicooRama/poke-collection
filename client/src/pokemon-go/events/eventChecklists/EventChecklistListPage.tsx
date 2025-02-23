import {useEventChecklists} from "./eventChecklist.hooks";
import {EventChecklist} from "./eventChecklist.interface";
import {Container, NewEntityCard, SkeletonLoader} from '@consus/react-ui';
import {history} from "../../../shared/history";
import {ListCardsContainer} from "../../../core/components/ListCardsContainer/ListCardsContainer";
import {EventCard} from "../components/EventCard/EventCard";

export const EventChecklistListPage = () => {
    const [eventChecklists, loadingEventChecklists] = useEventChecklists();
    const loading = loadingEventChecklists;

    return (<Container>
        <ListCardsContainer>
            <SkeletonLoader loading={loading} skeleton={<div/>}>
                {
                    eventChecklists.map((eventChecklist: EventChecklist) => (
                        <EventCard key={eventChecklist.name} name={eventChecklist.name}
                                      detailsUrl={`/go/event-checklist/${eventChecklist._id}`}
                                      editUrl={`/go/event-checklist/${eventChecklist._id}/editar`}/>
                    ))
                }
            </SkeletonLoader>
            <NewEntityCard description={'Crear nueva lista'} onClick={() => history.push(`/go/event-checklist/nuevo`)}/>
        </ListCardsContainer>
    </Container>)
};
