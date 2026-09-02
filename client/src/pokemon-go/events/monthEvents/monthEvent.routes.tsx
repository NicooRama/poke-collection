import {guardedRoutes} from '../../../core/routing/route.utils';
import {MonthEventListPage} from './MonthEventListPage';
import {MonthEventFormPage} from './MonthEventFormPage';
import {MonthEventDetailsPage} from './MonthEventDetailsPage';
import {CurrentMonthEventsPage} from './CurrentMonthEventsPage/CurrentMonthEventsPage';
import {NextMonthEventsPage} from './NextMonthEventsPage/NextMonthEventsPage';

const baseUrl = `/go/eventos-del-mes`;

export const monthEventRoutes = (isLoggedIn: boolean) => [
    ...guardedRoutes('MonthEventRoute-1', baseUrl, isLoggedIn, MonthEventListPage),
    ...guardedRoutes('MonthEventRoute-2', `${baseUrl}/actual`, isLoggedIn, CurrentMonthEventsPage),
    ...guardedRoutes('MonthEventRoute-3', `${baseUrl}/siguiente`, isLoggedIn, NextMonthEventsPage),
    ...guardedRoutes('MonthEventRoute-4', `${baseUrl}/nuevo`, isLoggedIn, MonthEventFormPage),
    ...guardedRoutes('MonthEventRoute-5', `${baseUrl}/:id`, isLoggedIn, MonthEventListPage),
    ...guardedRoutes('MonthEventRoute-6', `${baseUrl}/:id/editar`, isLoggedIn, MonthEventFormPage, {editMode: true}),
    ...guardedRoutes('MonthEventRoute-7', `${baseUrl}/:id/detalle`, isLoggedIn, MonthEventDetailsPage),
];
