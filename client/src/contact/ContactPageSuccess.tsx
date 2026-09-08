import {EmptyState, LinkButton, PageContainer} from '@consus/react-ui';
import {faCircleCheck} from '@fortawesome/free-regular-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import styles from './ContactPageSuccess.module.css';

/**
 * La consulta se envió.
 *
 * Era un `FormFrame` con el texto centrado a mano desde el CSS con tres
 * selectores `:global` sobre clases que el propio archivo pasaba como strings
 * (`className={'title'}`). `EmptyState` ya centra, ya trae el icono en su
 * círculo y ya se anuncia como región viva — que es lo que corresponde a una
 * pantalla que aparece DESPUÉS de una acción.
 */
export const ContactPageSuccess = () => (
    <PageContainer className={styles.page}>
        <EmptyState title={'¡Listo!'}
                    description={'La consulta se envió. Te respondemos por mail.'}
                    icon={<FontAwesomeIcon icon={faCircleCheck}/>}
                    variant={'plain'}
                    minHeight={320}
                    action={<LinkButton to={'/'} variant={'solid'} intent={'brand'}>Volver al inicio</LinkButton>}/>
    </PageContainer>
);
