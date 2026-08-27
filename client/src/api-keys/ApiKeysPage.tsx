import {useState} from 'react';
import {
    Button,
    ConfirmationPopoverButton,
    Container,
    FlexContainer,
    Input,
    SimpleTable,
    SkeletonLoader,
    Tag,
    Text,
    TrashButton,
} from '@consus/react-ui';
import styled from 'styled-components';
import {ApiKey, CreatedApiKey} from './apiKey.interface';
import {useApiKeys, useCreateApiKey, useRevokeApiKey} from './apiKey.hooks';
import {NewApiKeyPanel} from './components/NewApiKeyPanel';

const Content = styled.div`
    display: flex;
    flex-direction: column;
    gap: ${({theme}) => theme.spacing.sm}px;
`;

const Cell = styled.td`
    padding: ${({theme}) => theme.spacing.xs}px ${({theme}) => theme.spacing.sm}px;
    vertical-align: middle;
`;

const formatDate = (value?: string) => (value ? new Date(value).toLocaleDateString() : '—');

const headers = [
    {title: 'Nombre'},
    {title: 'Key'},
    {title: 'Estado'},
    {title: 'Último uso'},
    {title: 'Creada'},
    {title: ''},
];

export const ApiKeysPage = () => {
    const [apiKeys, loading] = useApiKeys();
    const [createApiKey, creating] = useCreateApiKey();
    const [revokeApiKey] = useRevokeApiKey();

    const [name, setName] = useState('');
    // El token recien creado vive solo en memoria y solo hasta que el usuario
    // cierra el panel: no se puede volver a pedir al backend.
    const [created, setCreated] = useState<CreatedApiKey | undefined>();

    const create = async () => {
        const trimmed = name.trim();
        if (!trimmed) return;
        const apiKey = await createApiKey(trimmed);
        setCreated(apiKey);
        setName('');
    };

    return (
        <Container>
            <Content>
                <Text size={'xlg'} weight={'semiBold'}>API Keys</Text>
                <Text size={'sm'}>
                    Las API keys identifican tu usuario desde afuera de la app (por ejemplo, el MCP).
                    Solo permiten leer tus colecciones: no pueden modificar nada ni crear otras keys.
                </Text>

                <FlexContainer gap={'sm'} alignItems={'center'}>
                    <Input
                        placeholder={'Nombre de la key (ej: MCP prod)'}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        onKeyDown={(e: any) => e.key === 'Enter' && create()}
                    />
                    <Button onClick={create} disabled={creating || !name.trim()}>
                        {creating ? 'Creando...' : 'Crear API key'}
                    </Button>
                </FlexContainer>

                {created && (
                    <NewApiKeyPanel apiKey={created} onClose={() => setCreated(undefined)}/>
                )}

                <SkeletonLoader loading={loading} skeleton={<div/>}>
                    <SimpleTable headers={headers}>
                        <tbody>
                        {apiKeys.length === 0 && (
                            <tr>
                                <Cell colSpan={headers.length}>
                                    <Text size={'sm'}>Todavía no creaste ninguna API key.</Text>
                                </Cell>
                            </tr>
                        )}
                        {apiKeys.map((apiKey: ApiKey) => (
                            <tr key={apiKey._id}>
                                <Cell><Text size={'sm'}>{apiKey.name}</Text></Cell>
                                <Cell><Text size={'sm'}>{apiKey.prefix}…</Text></Cell>
                                <Cell>
                                    <Tag>{apiKey.isActive ? 'Activa' : 'Revocada'}</Tag>
                                </Cell>
                                <Cell><Text size={'sm'}>{formatDate(apiKey.lastUsedAt)}</Text></Cell>
                                <Cell><Text size={'sm'}>{formatDate(apiKey.createdAt)}</Text></Cell>
                                <Cell>
                                    {apiKey.isActive && (
                                        <ConfirmationPopoverButton
                                            header={'Revocar API key'}
                                            message={`Revocar "${apiKey.name}"? Todo lo que la use va a dejar de funcionar.`}
                                            onAccept={() => revokeApiKey(apiKey._id)}
                                        >
                                            {({onClick}) => <TrashButton onClick={onClick}/>}
                                        </ConfirmationPopoverButton>
                                    )}
                                </Cell>
                            </tr>
                        ))}
                        </tbody>
                    </SimpleTable>
                </SkeletonLoader>
            </Content>
        </Container>
    );
};
