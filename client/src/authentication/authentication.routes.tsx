import {publicRoutes} from '../core/routing/route.utils';
import {SignUpPage} from './sign-up/SignUpPage';
import {LogoutPage} from './logout/LogoutPage';
import {SignInPage} from './sign-in/SignInPage';
import {TermsAndConditionsPage} from './terms-and-conditions/TermsAndConditionsPage';

/* Activar la cuenta y recuperar la contraseña los resuelve Auth0. */
export const authenticationRoutes = () => [
    ...publicRoutes('authRoute-1', '/registrarse', SignUpPage),
    ...publicRoutes('authRoute-2', '/ingresar', SignInPage),
    ...publicRoutes('authRoute-3', '/terminos-y-condiciones', TermsAndConditionsPage),
    ...publicRoutes('authRoute-4', '/salir', LogoutPage),
];
