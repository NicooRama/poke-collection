import {useMonthEvents} from "./monthEvent.hooks";
import {MonthEvent} from "./monthEvent.interface";
import {Container, NewEntityCard, SkeletonLoader} from '@consus/react-ui';
import {history} from "../../../shared/history";
import {ListCardsContainer} from "../../../core/components/ListCardsContainer/ListCardsContainer";
import {EventCard} from "../components/EventCard/EventCard";
import {monthEventTitle} from "./monthEvent.utils";

export const MonthEventListPage = () => {
    const [monthEvents, loading] = useMonthEvents();

    return (<Container>
        <ListCardsContainer>
            <SkeletonLoader loading={loading} skeleton={<div/>}>
                {
                    monthEvents.map((monthEvent: MonthEvent) => (
                        <EventCard key={monthEvent._id} name={monthEventTitle(monthEvent)}
                                   detailsUrl={`/go/eventos-del-mes/${monthEvent._id}`}
                                   editUrl={`/go/eventos-del-mes/${monthEvent._id}/editar`}/>
                    ))
                }
            </SkeletonLoader>
            <NewEntityCard description={'Crear nuevo mes'} onClick={() => history.push(`/go/eventos-del-mes/nuevo`)}/>
        </ListCardsContainer>
    </Container>)
};
