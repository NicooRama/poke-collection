import {publicRoutes} from '../core/routing/route.utils';
import {SignUpPage} from './sign-up/SignUpPage';
import {ActivationSentPage} from './activation/ActivationSentPage';
import {ActivationPage} from './activation/ActivationPage';
import {LogoutPage} from './logout/LogoutPage';
import {SignInPage} from './sign-in/SignInPage';
import {TermsAndConditionsPage} from './terms-and-conditions/TermsAndConditionsPage';
import {RecoverPasswordPage} from './recover-password/RecoverPasswordPage';
import {RecoverPasswordSentPage} from './recover-password/RecoverPasswordSentPage';
import {ActivateAccountPage} from './activation/ActivateAccountPage';
import {ChangePasswordPage} from './change-password/ChangePasswordPage';
import {ChangePasswordSuccessPage} from './change-password/ChangePasswordSuccessPage';

export const authenticationRoutes = () => [
    ...publicRoutes('authRoute-1', '/registrarse', SignUpPage),
    ...publicRoutes('authRoute-2', '/ingresar', SignInPage),
    ...publicRoutes('authRoute-3', '/terminos-y-condiciones', TermsAndConditionsPage),
    ...publicRoutes('authRoute-4', '/salir', LogoutPage),
    ...publicRoutes('authRoute-5', '/cuenta/recuperar-contrasena', RecoverPasswordPage),
    ...publicRoutes('authRoute-6', '/cuenta/reenviar-activacion', ActivateAccountPage),
    ...publicRoutes('authRoute-7', '/cuenta/recuperar-contrasena/exito', RecoverPasswordSentPage),
    ...publicRoutes('authRoute-8', ['/registrarse/exito', '/cuenta/reenviar-activacion/exito'], ActivationSentPage),
    ...publicRoutes('authRoute-9', '/cuenta/activar/:email/:recoverToken', ActivationPage),
    ...publicRoutes('authRoute-10', '/cuenta/cambiar-contrasena/:email/:recoverToken', ChangePasswordPage),
    ...publicRoutes('authRoute-11', '/cuenta/cambiar-contrasena/exito', ChangePasswordSuccessPage),
];
