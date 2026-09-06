import {fontAwesomeToIcon, FormFrame, Text} from "@consus/react-ui";
import {Container} from "../lib/@consus/react-ui/legacy";
import {faCheckCircle} from "@fortawesome/free-regular-svg-icons";
import styles from './ContactPageSuccess.module.css';

export const ContactPageSuccess = () => {
    return (<Container>
        <FormFrame icon={fontAwesomeToIcon(faCheckCircle)}
                   intent={'success'}>
            { /** @ts-ignore **/}
            <div className={styles.content}>
                <Text size={'lg'} weight={'semiBold'} className={'title'}>¡Exito!</Text>
                <Text className={'message'} size={'sm'}>
                    La consulta se ha enviado exitosamente
                </Text>
            </div>
        </FormFrame>
    </Container>)
};
