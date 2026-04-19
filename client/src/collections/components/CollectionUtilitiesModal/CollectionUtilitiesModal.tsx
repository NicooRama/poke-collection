import React, {useState} from 'react';
import styled from 'styled-components';
import {ModalContainer, modalStyles} from "../../../home/components/modal.layout";
import Modal from 'react-modal';
import {Button, Card, Divider, FlexContainer, GridContainer, Input, ModalHeader} from "@consus/react-ui";
import {Text} from "@consus/react-ui";
import {useGetEvolutionChainIds} from "../../collection.hooks";
import {CollectionService} from "../../collection.service";

const StyledFlexContainer = styled(FlexContainer)`
  justify-content: space-between;
  width: 100%;
`

const ExportSelect = styled.select`
    height: 36px;
    padding: 0 8px;
    border: 1px solid ${({theme}: any) => theme.colors.gray.darkest};
    border-radius: ${({theme}: any) => theme.borderRadius}px;
    background: transparent;
    cursor: pointer;

    &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }
`

const styles = {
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
        style={styles}
        {...props}
    >
        <GridContainer columns={1}>
            <ModalHeader onClose={onClose}>Utilidades</ModalHeader>
            <ModalContainer>
                <Card>
                    <FlexContainer direction={'column'} align={'start'}>
                        <Text size={'xs'} weight={'semiBold'}>Cadenas de busqueda</Text>
                        <Divider/>
                        <StyledFlexContainer>
                            <Button variant={'secondary'} onClick={searchIds}>Buscar ids de pokemones</Button>
                            {
                                ids && <Button variant={'secondary'} onClick={copyToClipboard}>Copiar</Button>
                            }
                        </StyledFlexContainer>
                        <Input tag={'textarea'} rows={12} value={ids}/>
                    </FlexContainer>
                </Card>
                <Card>
                    <FlexContainer direction={'column'} align={'start'}>
                        <Text size={'xs'} weight={'semiBold'}>Exportar colección</Text>
                        <Divider/>
                        <FlexContainer>
                            <ExportSelect
                                value={exportFormat}
                                onChange={e => setExportFormat(e.target.value as 'json' | 'csv' | 'xlsx' | 'gsheet')}
                                disabled={isExporting}
                            >
                                <option value="json">JSON</option>
                                <option value="csv">CSV</option>
                                <option value="xlsx">Excel</option>
                                <option value="gsheet">Google Sheets</option>
                            </ExportSelect>
                            <Button variant={'secondary'} onClick={handleExport} disabled={isExporting}>
                                {isExporting ? 'Exportando...' : 'Exportar'}
                            </Button>
                        </FlexContainer>
                    </FlexContainer>
                </Card>
            </ModalContainer>
        </GridContainer>
    </Modal>)
};
