import {ReactNode} from 'react';
import {PageContainer} from '@consus/react-ui';
import styles from './AuthPageLayout.module.css';

/**
 * El marco de las pantallas de sesión: ingresar, registrarse, activar la cuenta,
 * cambiar la contraseña.
 *
 * Existe porque las seis eran el mismo `Container` del shim de compatibilidad
 * envolviendo un formulario de `@consus/react-forms`, y ninguna centraba nada:
 * el formulario quedaba pegado arriba a la izquierda de una pantalla por lo
 * demás vacía. Acá el contenido se acota y se centra en los dos ejes, que es lo
 * que se espera de una pantalla de login.
 */
export const AuthPageLayout = ({children}: {children: ReactNode}) => (
    <PageContainer className={styles.page}>
        <div className={styles.content}>{children}</div>
    </PageContainer>
);
