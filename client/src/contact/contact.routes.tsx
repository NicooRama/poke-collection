import {publicRoutes} from '../core/routing/route.utils';
import {ContactPage} from './ContactPage';
import {ContactPageSuccess} from './ContactPageSuccess';

export const contactRoutes = () => [
    ...publicRoutes('contactRoute-1', '/contacto', ContactPage),
    ...publicRoutes('contactRoute-2', '/contacto/exito', ContactPageSuccess),
];
