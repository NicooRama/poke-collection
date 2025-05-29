import React, {useState} from 'react';
import styled from 'styled-components';
import {ModalContainer, modalStyles} from "../../../home/components/modal.layout";
import Modal from 'react-modal';
import {Button, Card, Divider, FlexContainer, GridContainer, Input, ModalHeader} from "@consus/react-ui";
import {Text} from "@consus/react-ui";
import {useGetEvolutionChainIds} from "../../collection.hooks";

const StyledFlexContainer = styled(FlexContainer)`
  justify-content: space-between;
  width: 100%;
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
    isOpen: boolean,
    onClose: () => void,
    "data-testid"?: string;
}

export const CollectionUtilitiesModal = ({
                                             isOpen,
                                             onClose,
                                             collectionId,
                                             ...props
                                         }: CollectionUtilitiesModalProps) => {
    const [ids, setIds] = useState('');
    const getEvolutionChainIds = useGetEvolutionChainIds(collectionId);

    const searchIds = async () => {
        const ids = await getEvolutionChainIds();
        setIds(ids.join(','));
    };

    const copyToClipboard = () => {
        navigator?.clipboard?.writeText(ids);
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
            </ModalContainer>
        </GridContainer>
    </Modal>)
};
