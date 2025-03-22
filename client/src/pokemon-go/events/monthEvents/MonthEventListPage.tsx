import {useMonthEvents, useRemoveMonthEvent} from "./monthEvent.hooks";
import {MonthEvent} from "./monthEvent.interface";
import {Container, NewEntityCard, SkeletonLoader} from '@consus/react-ui';
import {history} from "../../../shared/history";
import {ListCardsContainer} from "../../../core/components/ListCardsContainer/ListCardsContainer";
import {MonthEventCard} from "../components/MonthEventCard/MonthEventCard";
import {monthEventTitle} from "./monthEvent.utils";

export const MonthEventListPage = () => {
    const [monthEvents, loading] = useMonthEvents();
    const [removeMonthEvent, removing] = useRemoveMonthEvent();

    return (<Container>
        <ListCardsContainer>
            <SkeletonLoader loading={loading} skeleton={<div/>}>
                {
                    monthEvents.map((monthEvent: MonthEvent) => (
                        <MonthEventCard key={monthEvent._id} 
                                   monthEvent={monthEvent}
                                   detailsUrl={`/go/eventos-del-mes/${monthEvent._id}/detalle`}
                                   editUrl={`/go/eventos-del-mes/${monthEvent._id}/editar`}
                                   onRemove={removeMonthEvent}/>
                    ))
                }
            </SkeletonLoader>
            <NewEntityCard description={'Crear nuevo mes'} onClick={() => history.push(`/go/eventos-del-mes/nuevo`)}/>
        </ListCardsContainer>
    </Container>)
};
