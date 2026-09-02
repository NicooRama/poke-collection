import {guardedRoutes} from '../../../core/routing/route.utils';
import {EventChecklistPage} from './EventChecklistPage';
import {EventChecklistListPage} from './EventChecklistListPage';
import {EventChecklistFormPage} from './components/EventChecklistFormPage/EventChecklistFormPage';

const baseUrl = `/go/event-checklist`;

export const eventChecklistRoutes = (isLoggedIn: boolean) => [
    ...guardedRoutes('EventChecklistRoute-1', baseUrl, isLoggedIn, EventChecklistListPage),
    ...guardedRoutes('EventChecklistRoute-2', `${baseUrl}/nuevo`, isLoggedIn, EventChecklistFormPage),
    ...guardedRoutes('EventChecklistRoute-3', `${baseUrl}/:id`, isLoggedIn, EventChecklistPage),
    ...guardedRoutes('EventChecklistRoute-4', `${baseUrl}/:id/editar`, isLoggedIn, EventChecklistFormPage),
];
