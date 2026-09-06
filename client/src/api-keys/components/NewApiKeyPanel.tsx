import {Button, Card, Text} from "@consus/react-ui";
import {FlexContainer} from "../../lib/@consus/react-ui/legacy";
import {CreatedApiKey} from '../apiKey.interface';
import {NotifierService} from '../../shared/notifier.service';
import {ApiKeyMessages} from '../apiKey.messages';

import styles from './NewApiKeyPanel.module.css';

interface Props {
    apiKey: CreatedApiKey;
    onClose: () => void;
}

/**
 * El token solo viaja en la respuesta del create (en la base queda el hash), asi
 * que se muestra una unica vez y con la advertencia bien visible: si el usuario
 * cierra el panel sin copiarlo, no hay forma de recuperarlo.
 */
export const NewApiKeyPanel = ({apiKey, onClose}: Props) => {
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(apiKey.key);
            NotifierService.showSuccess(ApiKeyMessages.COPIED);
        } catch (e) {
            NotifierService.showError(ApiKeyMessages.COPY_ERROR);
        }
    };

    return (
        <Card className={styles.panel}>
            <Text size={'md'} weight={'semiBold'}>API key "{apiKey.name}" creada</Text>
            <Text size={'sm'}>
                Copiala ahora: es la única vez que se muestra. Si la perdés, revocala y creá una nueva.
            </Text>
            <code className={styles.keyBox}>{apiKey.key}</code>
            <FlexContainer gap={'md'}>
                <Button onClick={copy}>Copiar</Button>
                <Button variant={'outline'} onClick={onClose}>Ya la guardé</Button>
            </FlexContainer>
        </Card>
    );
};
