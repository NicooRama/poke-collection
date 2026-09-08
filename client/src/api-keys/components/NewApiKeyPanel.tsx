import {Alert, Button, Card, Heading, Text} from '@consus/react-ui';
import {faCopy} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {CreatedApiKey} from '../apiKey.interface';
import {NotifierService} from '../../shared/notifier.service';
import {ApiKeyMessages} from '../apiKey.messages';
import styles from './NewApiKeyPanel.module.css';

interface Props {
    apiKey: CreatedApiKey;
    onClose: () => void;
}

/**
 * El token recién creado.
 *
 * Sólo viaja en la respuesta del create —en la base queda el hash—, así que se
 * muestra una única vez. La advertencia pasó de un `Text` suelto a un `Alert` de
 * intención `warning`: es lo único de la pantalla que tiene consecuencias si se
 * ignora, y se leía igual que el resto del texto.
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
        <Card as={'section'} className={styles.panel}>
            <Heading level={2} size={'sm'}>API key «{apiKey.name}» creada</Heading>

            <Alert intent={'warning'} title={'Copiala ahora'}>
                Es la única vez que se muestra. Si la perdés, revocala y creá una nueva.
            </Alert>

            <code className={styles.keyBox}>{apiKey.key}</code>

            <div className={styles.actions}>
                <Button onClick={copy} iconStart={<FontAwesomeIcon icon={faCopy}/>}>Copiar</Button>
                <Button variant={'outline'} onClick={onClose}>Ya la guardé</Button>
            </div>
        </Card>
    );
};
