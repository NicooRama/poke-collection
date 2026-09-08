import {useState} from 'react';
import {
    Alert,
    Badge,
    Button,
    Card,
    EmptyState,
    IconButton,
    Modal,
    PageContainer,
    PageHeaderBar,
    PageHeaderRow,
    PageHeaderTitle,
    SkeletonLoader,
    SkeletonSquare,
    Text,
} from '@consus/react-ui';
import {faPlus, faTrash} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {ApiKey, CreatedApiKey} from './apiKey.interface';
import {useApiKeys, useCreateApiKey, useRevokeApiKey} from './apiKey.hooks';
import {NewApiKeyPanel} from './components/NewApiKeyPanel';
import styles from './ApiKeysPage.module.css';

const formatDate = (value?: string) => (value ? new Date(value).toLocaleDateString() : '—');

/**
 * Las API keys del usuario.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Tiene `<h1>`. El título era un `Text size="xlg"`.
 * · La explicación de para qué sirven es un `Alert` informativo y no un párrafo
 *   suelto que se leía como contenido más.
 * · La tabla salió del shim (`SimpleTable`) y es una `<table>` propia que en
 *   mobile scrollea dentro de su tarjeta, en vez de desbordar la página.
 * · El estado es un `Badge` con intención: "Revocada" se pintaba igual que
 *   "Activa", los dos con el `Tag` neutro por defecto.
 * · Revocar se confirma en un diálogo, como el resto de la app, y el botón dice
 *   qué key revoca.
 * · Hay esqueleto de carga y estado vacío. El `SkeletonLoader` recibía un
 *   `<div/>`, así que la pantalla quedaba en blanco mientras cargaba.
 */
export const ApiKeysPage = () => {
    const [apiKeys, loading] = useApiKeys();
    const [createApiKey, creating] = useCreateApiKey();
    const [revokeApiKey, revoking] = useRevokeApiKey();

    const [name, setName] = useState('');
    /* El token recién creado vive sólo en memoria y sólo hasta que el usuario
       cierra el panel: no se puede volver a pedir al backend. */
    const [created, setCreated] = useState<CreatedApiKey | undefined>();
    const [toRevoke, setToRevoke] = useState<ApiKey | undefined>();

    const create = async () => {
        const trimmed = name.trim();
        if (!trimmed) return;
        setCreated(await createApiKey(trimmed));
        setName('');
    };

    const confirmRevoke = async () => {
        if (!toRevoke) return;
        await revokeApiKey(toRevoke._id);
        setToRevoke(undefined);
    };

    return (
        <PageContainer rhythm={'none'} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'}>
                    <PageHeaderTitle title={'API Keys'}
                                     subtitle={loading
                                         ? 'Cargando…'
                                         : `${apiKeys.length} ${apiKeys.length === 1 ? 'key' : 'keys'}`}/>
                </PageHeaderRow>
            </PageHeaderBar>

            <div className={styles.body}>
                <Alert intent={'info'} title={'Para qué sirven'}>
                    Las API keys identifican tu usuario desde afuera de la app (por ejemplo, el MCP). Sólo permiten
                    leer tus colecciones: no pueden modificar nada ni crear otras keys.
                </Alert>

                <Card as={'section'} className={styles.create}>
                    <label className={styles.field}>
                        <Text size={'sm'} weight={'semiBold'}>Nombre de la key</Text>
                        <input className={styles.input}
                               value={name}
                               placeholder={'MCP prod'}
                               onChange={(e) => setName(e.target.value)}
                               onKeyDown={(e) => e.key === 'Enter' && create()}/>
                    </label>
                    <Button onClick={create}
                            loading={creating}
                            disabled={!name.trim()}
                            iconStart={<FontAwesomeIcon icon={faPlus}/>}>
                        Crear API key
                    </Button>
                </Card>

                {!!created && <NewApiKeyPanel apiKey={created} onClose={() => setCreated(undefined)}/>}

                <SkeletonLoader loading={loading} skeleton={<SkeletonSquare height={'220px !important'}/>}>
                    {apiKeys.length === 0 ? (
                        <EmptyState title={'Todavía no creaste ninguna API key'}
                                    description={'Poné un nombre arriba y creá la primera.'}
                                    headingLevel={2}/>
                    ) : (
                        <Card as={'section'} padding={'none'} className={styles.tableCard}>
                            {/* El contenedor scrollea, no la página: una tabla de seis
                                columnas no entra en un teléfono de ninguna manera. */}
                            <div className={styles.tableScroll}>
                                <table className={styles.table}>
                                    <thead>
                                    <tr>
                                        <th scope={'col'}>Nombre</th>
                                        <th scope={'col'}>Key</th>
                                        <th scope={'col'}>Estado</th>
                                        <th scope={'col'}>Último uso</th>
                                        <th scope={'col'}>Creada</th>
                                        <th scope={'col'}><span className={styles.srOnly}>Acciones</span></th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {apiKeys.map((apiKey) => (
                                        <tr key={apiKey._id}>
                                            <td><Text size={'sm'} weight={'semiBold'}>{apiKey.name}</Text></td>
                                            <td><code className={styles.prefix}>{apiKey.prefix}…</code></td>
                                            <td>
                                                <Badge intent={apiKey.isActive ? 'success' : 'neutral'}
                                                       variant={'soft'}
                                                       size={'sm'}>
                                                    {apiKey.isActive ? 'Activa' : 'Revocada'}
                                                </Badge>
                                            </td>
                                            <td><Text size={'sm'} color={'muted'}>{formatDate(apiKey.lastUsedAt)}</Text></td>
                                            <td><Text size={'sm'} color={'muted'}>{formatDate(apiKey.createdAt)}</Text></td>
                                            <td className={styles.actionCell}>
                                                {apiKey.isActive && (
                                                    <IconButton icon={faTrash}
                                                                variant={'ghost'}
                                                                intent={'danger'}
                                                                mini={true}
                                                                aria-label={`Revocar ${apiKey.name}`}
                                                                onClick={() => setToRevoke(apiKey)}/>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        </Card>
                    )}
                </SkeletonLoader>
            </div>

            <Modal open={!!toRevoke}
                   onClose={() => setToRevoke(undefined)}
                   title={'Revocar API key'}
                   size={'sm'}
                   footer={
                       <>
                           <Button variant={'ghost'} intent={'neutral'} onClick={() => setToRevoke(undefined)}>
                               Cancelar
                           </Button>
                           <Button variant={'solid'} intent={'danger'} loading={revoking} onClick={confirmRevoke}>
                               Revocar
                           </Button>
                       </>
                   }>
                <Text size={'sm'}>
                    Todo lo que use <b>{toRevoke?.name}</b> va a dejar de funcionar. No se puede deshacer.
                </Text>
            </Modal>
        </PageContainer>
    );
};
