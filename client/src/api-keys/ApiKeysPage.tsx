import {useState} from 'react';
import {Button, ConfirmationPopoverButton, Input, SkeletonLoader, Tag, Text, TrashButton} from "@consus/react-ui";
import {Container, FlexContainer, SimpleTable} from "../lib/@consus/react-ui/legacy";
import {ApiKey, CreatedApiKey} from './apiKey.interface';
import {useApiKeys, useCreateApiKey, useRevokeApiKey} from './apiKey.hooks';
import {NewApiKeyPanel} from './components/NewApiKeyPanel';

import styles from './ApiKeysPage.module.css';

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
            <div className={styles.content}>
                <Text size={'xlg'} weight={'semiBold'}>API Keys</Text>
                <Text size={'sm'}>
                    Las API keys identifican tu usuario desde afuera de la app (por ejemplo, el MCP).
                    Solo permiten leer tus colecciones: no pueden modificar nada ni crear otras keys.
                </Text>

                <FlexContainer gap={'md'} align={'center'}>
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
                                <td className={styles.cell} colSpan={headers.length}>
                                    <Text size={'sm'}>Todavía no creaste ninguna API key.</Text>
                                </td>
                            </tr>
                        )}
                        {apiKeys.map((apiKey: ApiKey) => (
                            <tr key={apiKey._id}>
                                <td className={styles.cell}><Text size={'sm'}>{apiKey.name}</Text></td>
                                <td className={styles.cell}><Text size={'sm'}>{apiKey.prefix}…</Text></td>
                                <td className={styles.cell}>
                                    <Tag>{apiKey.isActive ? 'Activa' : 'Revocada'}</Tag>
                                </td>
                                <td className={styles.cell}><Text size={'sm'}>{formatDate(apiKey.lastUsedAt)}</Text></td>
                                <td className={styles.cell}><Text size={'sm'}>{formatDate(apiKey.createdAt)}</Text></td>
                                <td className={styles.cell}>
                                    {apiKey.isActive && (
                                        <ConfirmationPopoverButton
                                            header={'Revocar API key'}
                                            message={`Revocar "${apiKey.name}"? Todo lo que la use va a dejar de funcionar.`}
                                            onAccept={async () => { await revokeApiKey(apiKey._id); }}
                                        >
                                            {({onClick}) => <TrashButton onClick={onClick}/>}
                                        </ConfirmationPopoverButton>
                                    )}
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </SimpleTable>
                </SkeletonLoader>
            </div>
        </Container>
    );
};
