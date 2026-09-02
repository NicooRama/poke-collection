import {useNavigate} from 'react-router-dom';
import {registerNavigate} from '../../shared/history';

/**
 * Conecta el `navigate` del router con el singleton `history` de la app.
 *
 * Se registra durante el render y no en un efecto a propósito: un efecto corre
 * después del primer paint, y hay redirecciones (por ejemplo las de las acciones
 * de autenticación) que pueden dispararse antes de eso y se perderían.
 */
export const NavigationBridge = () => {
    registerNavigate(useNavigate());
    return null;
};
