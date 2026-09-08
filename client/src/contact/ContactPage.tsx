import {useEffect, useState} from 'react';
import {toast} from 'react-toastify';
import {PageContainer, PageHeaderBar, PageHeaderRow, PageHeaderTitle} from '@consus/react-ui';
import {useUserData} from '../authentication/authentication.hooks';
import {ContactForm} from './ContactForm';
import {ContactService} from './contact.service';
import {ContactMessages} from './contact.messages';
import {history} from '../shared/history';
import styles from './ContactPage.module.css';

/**
 * El formulario de contacto.
 *
 * Tiene encabezado: antes la pantalla arrancaba directamente en el primer campo,
 * sin decir de qué era ni para qué.
 */
export const ContactPage = () => {
    const user = useUserData();
    const [reasons, setReasons] = useState([]);

    useEffect(() => {
        ContactService.getReasons()
            .then((response: any) => setReasons(response.data))
            .catch(() => toast.error(ContactMessages.LOAD_REASONS_ERROR));
    }, []);

    const sendClaim = async (contact: any) => {
        let response;
        try {
            response = await ContactService.create(contact);
        } catch (e) {
            toast.error(ContactMessages.CREATE_ERROR);
            return;
        }
        toast.success(response.data.data);
        history.push('/contacto/exito');
    };

    return (
        <PageContainer rhythm={'none'} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'} className={styles.headerRow}>
                    <PageHeaderTitle title={'Contacto'}
                                     subtitle={'Contanos qué te pasó y te respondemos por mail'}/>
                </PageHeaderRow>
            </PageHeaderBar>

            <div className={styles.body}>
                <ContactForm email={user?.username} reasons={reasons} onSubmit={sendClaim}/>
            </div>
        </PageContainer>
    );
};
