import {useState} from 'react';
import {Button, Card, Modal, Overline, Select, Text, Textarea} from '@consus/react-ui';
import {faCopy, faDownload, faMagnifyingGlass} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {useGetEvolutionChainIds} from '../../collection.hooks';
import {CollectionService} from '../../collection.service';
import styles from './CollectionUtilitiesModal.module.css';

export interface CollectionUtilitiesModalProps {
    collectionId: string;
    collectionName: string;
    isOpen: boolean;
    onClose: () => void;
}

type ExportFormat = 'json' | 'csv' | 'xlsx' | 'gsheet';

const FORMATS: {value: ExportFormat; label: string}[] = [
    {value: 'json', label: 'JSON'},
    {value: 'csv', label: 'CSV'},
    {value: 'xlsx', label: 'Excel'},
    {value: 'gsheet', label: 'Google Sheets'},
];

/**
 * Las utilidades de una colección: sacar los ids de las cadenas evolutivas y
 * exportarla.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Usa el `Modal` de la librería y no `react-modal` con un objeto de estilos
 *   inline. El de la librería es un `<dialog>`: cierra con Escape, atrapa el
 *   foco y devuelve el foco al cerrarse, tres cosas que había que escribir a
 *   mano y que acá no estaban.
 * · El `<select>` de formato estaba dibujado a mano en CSS —incluido un borde
 *   `--consus-fg-default` que no es un color de borde— en vez de usar `Select`.
 * · El textarea de ids es de sólo lectura y lo dice. Era un `Input` editable
 *   cuyo valor se pisaba en el próximo "Buscar": escribir ahí no hacía nada.
 * · "Copiar" avisa si el navegador no deja copiar. Antes fallaba en silencio.
 */
export const CollectionUtilitiesModal = ({
                                             isOpen,
                                             onClose,
                                             collectionId,
                                             collectionName,
                                         }: CollectionUtilitiesModalProps) => {
    const [ids, setIds] = useState('');
    const [searching, setSearching] = useState(false);
    const [copied, setCopied] = useState(false);
    const [exportFormat, setExportFormat] = useState<ExportFormat>('json');
    const [isExporting, setIsExporting] = useState(false);
    const getEvolutionChainIds = useGetEvolutionChainIds(collectionId);

    const searchIds = async () => {
        setSearching(true);
        try {
            setIds((await getEvolutionChainIds()).join(','));
            setCopied(false);
        } finally {
            setSearching(false);
        }
    };

    const copyToClipboard = async () => {
        try {
            await navigator.clipboard.writeText(ids);
            setCopied(true);
        } catch (e) {
            setCopied(false);
        }
    };

    const handleExport = async () => {
        setIsExporting(true);
        try {
            await CollectionService.exportCollection(collectionId, collectionName, exportFormat);
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <Modal open={isOpen} onClose={onClose} title={'Utilidades'} size={'md'}>
            <div className={styles.sections}>
                <Card as={'section'} className={styles.section}>
                    <Overline tag={'h3'}>Cadenas de búsqueda</Overline>
                    <Text size={'xs'} color={'muted'}>
                        Los ids de las cadenas evolutivas de la colección, para pegar en un buscador.
                    </Text>

                    <div className={styles.actions}>
                        <Button variant={'outline'}
                                loading={searching}
                                onClick={searchIds}
                                iconStart={<FontAwesomeIcon icon={faMagnifyingGlass}/>}>
                            Buscar ids
                        </Button>
                        {!!ids && (
                            <Button variant={'outline'}
                                    onClick={copyToClipboard}
                                    iconStart={<FontAwesomeIcon icon={faCopy}/>}>
                                {copied ? 'Copiado' : 'Copiar'}
                            </Button>
                        )}
                    </div>

                    <Textarea value={ids}
                              readOnly={true}
                              rows={8}
                              aria-label={'Ids de las cadenas evolutivas'}
                              placeholder={'Tocá "Buscar ids" para traerlos.'}/>
                </Card>

                <Card as={'section'} className={styles.section}>
                    <Overline tag={'h3'}>Exportar colección</Overline>
                    <Text size={'xs'} color={'muted'}>Se descarga todo lo que tengas cargado.</Text>

                    <div className={styles.actions}>
                        <Select aria-label={'Formato de exportación'}
                                items={FORMATS}
                                selected={FORMATS.find((f) => f.value === exportFormat)}
                                render={'label'}
                                disabled={isExporting}
                                onChange={(item) => setExportFormat(item.value)}/>
                        <Button variant={'outline'}
                                loading={isExporting}
                                onClick={handleExport}
                                iconStart={<FontAwesomeIcon icon={faDownload}/>}>
                            Exportar
                        </Button>
                    </div>
                </Card>
            </div>
        </Modal>
    );
};
