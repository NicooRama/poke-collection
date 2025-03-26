import {GuardedRoute} from "@consus/react-ui";
import { MonthEventListPage } from "./MonthEventListPage";
import { MonthEventFormPage } from "./MonthEventFormPage";
import { MonthEventDetailsPage } from "./MonthEventDetailsPage";
import { CurrentMonthEventsPage } from "./CurrentMonthEventsPage/CurrentMonthEventsPage";
import { NextMonthEventsPage } from "./NextMonthEventsPage/NextMonthEventsPage";

const baseUrl = `/go/eventos-del-mes`;

export const monthEventRoutes = (isLoggedIn: boolean) => {
    const key = (index : number) => `MonthEventRoute-${index}`;

    return ([
        <GuardedRoute key={key(1)} exact path={`${baseUrl}`} isLoggedIn={isLoggedIn} component={MonthEventListPage} />,
        <GuardedRoute key={key(1)} exact path={`${baseUrl}/actual`} isLoggedIn={isLoggedIn} component={CurrentMonthEventsPage} />,
        <GuardedRoute key={key(2)} exact path={`${baseUrl}/siguiente`} isLoggedIn={isLoggedIn} component={NextMonthEventsPage} />,
        <GuardedRoute key={key(2)} exact path={`${baseUrl}/nuevo`} isLoggedIn={isLoggedIn} component={ MonthEventFormPage} />,
        <GuardedRoute key={key(3)} exact path={`${baseUrl}/:id`} isLoggedIn={isLoggedIn} component={ MonthEventListPage} />,
        <GuardedRoute key={key(4)} exact path={`${baseUrl}/:id/editar`} isLoggedIn={isLoggedIn} component={ MonthEventFormPage} componentProps={ {editMode: true} } />,
        <GuardedRoute key={key(5)} exact path={`${baseUrl}/:id/detalle`} isLoggedIn={isLoggedIn} component={ MonthEventDetailsPage} />,
    ])
}
