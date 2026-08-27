import {Button, Card, FlexContainer, Text} from '@consus/react-ui';
import styled from 'styled-components';
import {CreatedApiKey} from '../apiKey.interface';
import {NotifierService} from '../../shared/notifier.service';
import {ApiKeyMessages} from '../apiKey.messages';

const Panel = styled(Card)`
    display: flex;
    flex-direction: column;
    gap: ${({theme}) => theme.spacing.sm}px;
    border: 2px solid ${({theme}) => theme.colors.primary.normal};
`;

const KeyBox = styled.code`
    display: block;
    padding: ${({theme}) => theme.spacing.sm}px;
    border-radius: 4px;
    background: ${({theme}) => theme.colors.gray.lightest};
    font-family: monospace;
    font-size: 13px;
    word-break: break-all;
`;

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
        <Panel>
            <Text size={'md'} weight={'semiBold'}>API key "{apiKey.name}" creada</Text>
            <Text size={'sm'}>
                Copiala ahora: es la única vez que se muestra. Si la perdés, revocala y creá una nueva.
            </Text>
            <KeyBox>{apiKey.key}</KeyBox>
            <FlexContainer gap={'sm'}>
                <Button onClick={copy}>Copiar</Button>
                <Button variant={'secondary'} onClick={onClose}>Ya la guardé</Button>
            </FlexContainer>
        </Panel>
    );
};
