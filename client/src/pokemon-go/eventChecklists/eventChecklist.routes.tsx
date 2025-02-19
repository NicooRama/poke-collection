import {GuardedRoute} from "@consus/react-ui";
import { EventChecklistPage } from "./EventChecklistPage";
import {EventChecklistListPage} from "./EventChecklistListPage";
import {EventChecklistFormPage} from "./components/EventChecklistFormPage/EventChecklistFormPage";

const baseUrl = `/go/event-checklist`;

export const eventChecklistRoutes = (isLoggedIn: boolean) => {
    const key = (index : number) => `EventChecklistRoute-${index}`;

    return ([
        <GuardedRoute key={key(1)} exact path={`${baseUrl}`} isLoggedIn={isLoggedIn} component={EventChecklistListPage} />,
        <GuardedRoute key={key(2)} exact path={`${baseUrl}/nuevo`} isLoggedIn={isLoggedIn} component={EventChecklistFormPage} />,
        <GuardedRoute key={key(3)} exact path={`${baseUrl}/:id`} isLoggedIn={isLoggedIn} component={ EventChecklistPage} />,
        <GuardedRoute key={key(4)} exact path={`${baseUrl}/:id/editar`} isLoggedIn={isLoggedIn} component={ EventChecklistFormPage} />,
        // <GuardedRoute key={key(4)} exact path={`${baseUrl}/:id/editar`} isLoggedIn={isLoggedIn} component={ EventChecklistFormPage} componentProps={ {editMode: true} } />,
        // <GuardedRoute key={key(5)} exact path={`${baseUrl}/:id/detalle`} isLoggedIn={isLoggedIn} component={ EventChecklistDetailsPage} />,
    ])
}
