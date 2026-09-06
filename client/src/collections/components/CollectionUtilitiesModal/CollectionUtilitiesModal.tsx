import React, {useState} from 'react';
import {ModalContainer} from '../../../home/components/modal.layout';
import Modal from 'react-modal';
import {Button, Card, Divider, Input, ModalHeader} from "@consus/react-ui";
import {FlexContainer, GridContainer} from "../../../lib/@consus/react-ui/legacy";
import {Text} from "@consus/react-ui";
import {useGetEvolutionChainIds} from "../../collection.hooks";
import {CollectionService} from "../../collection.service";
import styles from './CollectionUtilitiesModal.module.css';
const modalStyle = {
    content: {
        width: 'auto',
        maxWidth: '80%',
        margin: '0 auto'
    }
}

export interface CollectionUtilitiesModalProps {
    collectionId: string;
    collectionName: string;
    isOpen: boolean,
    onClose: () => void,
    "data-testid"?: string;
}

export const CollectionUtilitiesModal = ({
                                             isOpen,
                                             onClose,
                                             collectionId,
                                             collectionName,
                                             ...props
                                         }: CollectionUtilitiesModalProps) => {
    const [ids, setIds] = useState('');
    const [exportFormat, setExportFormat] = useState<'json' | 'csv' | 'xlsx' | 'gsheet'>('json');
    const [isExporting, setIsExporting] = useState(false);
    const getEvolutionChainIds = useGetEvolutionChainIds(collectionId);

    const searchIds = async () => {
        const ids = await getEvolutionChainIds();
        setIds(ids.join(','));
    };

    const copyToClipboard = () => {
        navigator?.clipboard?.writeText(ids);
    };

    const handleExport = async () => {
        setIsExporting(true);
        try {
            await CollectionService.exportCollection(collectionId, collectionName, exportFormat);
        } finally {
            setIsExporting(false);
        }
    };

    return (<Modal
        isOpen={isOpen}
        onRequestClose={onClose}
        style={modalStyle}
        {...props}
    >
        <GridContainer columns={1}>
            <ModalHeader onClose={onClose}>Utilidades</ModalHeader>
            <ModalContainer>
                <Card>
                    <FlexContainer direction={'column'} align={'start'}>
                        <Text size={'xs'} weight={'semiBold'}>Cadenas de busqueda</Text>
                        <Divider/>
                        <FlexContainer className={styles.styledFlexContainer}>
                            <Button variant={'outline'} onClick={searchIds}>Buscar ids de pokemones</Button>
                            {
                                ids && <Button variant={'outline'} onClick={copyToClipboard}>Copiar</Button>
                            }
                        </FlexContainer>
                        <Input tag={'textarea'} className={styles.idsTextarea} value={ids}/>
                    </FlexContainer>
                </Card>
                <Card>
                    <FlexContainer direction={'column'} align={'start'}>
                        <Text size={'xs'} weight={'semiBold'}>Exportar colección</Text>
                        <Divider/>
                        <FlexContainer>
                            <select className={styles.exportSelect}
                                value={exportFormat}
                                onChange={e => setExportFormat(e.target.value as 'json' | 'csv' | 'xlsx' | 'gsheet')}
                                disabled={isExporting}
                            >
                                <option value="json">JSON</option>
                                <option value="csv">CSV</option>
                                <option value="xlsx">Excel</option>
                                <option value="gsheet">Google Sheets</option>
                            </select>
                            <Button variant={'outline'} onClick={handleExport} disabled={isExporting}>
                                {isExporting ? 'Exportando...' : 'Exportar'}
                            </Button>
                        </FlexContainer>
                    </FlexContainer>
                </Card>
            </ModalContainer>
        </GridContainer>
    </Modal>)
};
