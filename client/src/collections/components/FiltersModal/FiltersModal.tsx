import React from 'react';


import styled from 'styled-components';
import { ObservationFilter } from '../ObservationFilter/ObservationFilter';
import { GenderFilter } from '../GenderFilter/GenderFilter';
import { VariantFilters } from '../FiltersPanel/FiltersPanel';
import { VariantFilter } from '../VariantFilter/VariantFilter';
import { mobileMediaQuery, RadioButtonGroup } from '@consus/react-ui'
import { Collection } from '../../collection.interface';
import Modal from "react-modal";
import { FlexContainer, ModalHeader, Text, Button } from '@consus/react-ui';
import { useHistory } from 'react-router-dom';
import { useRegions } from '../../../pokes/pokemon.hooks';
import { renderRegion } from '../../../pokes/pokemon.utils';

export const Content = styled.div`
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 12px;

    ${mobileMediaQuery} {
        grid-template-columns: 1fr;
        justify-content: stretch;
    }
`

const styles = {
    content: {
        width: 'auto',
        maxWidth: '80%',
        margin: '0 auto'
    }
}


export interface FiltersModalProps {
    collection: Collection;
    isOpen: boolean;
    onClose: () => void;
    "data-testid"?: string;
}

export const FiltersModal = ({ collection, isOpen, onClose, ...props }: FiltersModalProps) => {
    const history = useHistory();
    const [regions, isLoadingRegions] = useRegions();

    const handleRegionChange = (region: string) => {
        console.log(region);
        history.replace({
            search: `region=${region}`
        });
    }

    const cleanFilters = () => {
        history.replace({
            search: ''
        });
    }

    return (<Modal
        isOpen={isOpen}
        onRequestClose={onClose}
        style={styles}
        {...props}
    >
        <FlexContainer direction={'column'}>
            <ModalHeader onClose={onClose}>
                <Text size={'lg'}>Filtros</Text>
            </ModalHeader>
            <Content>
                <ObservationFilter />
                <GenderFilter />
            </Content>
            <FlexContainer direction={'column'}>
                <Text size={'sm'}>Formas regionales</Text>
                <RadioButtonGroup
                    options={regions}
                    render={renderRegion}
                    onCheck={handleRegionChange}
                />
            </FlexContainer>
            <FlexContainer direction={'column'}>
                <Text size={'sm'}>Variantes</Text>
                <VariantFilters>
                    {
                        collection.variants.map((variant) => {
                            return <VariantFilter variant={variant} key={variant.type} />
                        })
                    }
                </VariantFilters>
            </FlexContainer>
            <FlexContainer>
                <Button variant={'primary'} onClick={onClose}>Aceptar</Button>
                <Button variant={'secondary'} onClick={cleanFilters}>Limpiar</Button>
            </FlexContainer>
        </FlexContainer>
    </Modal>)
};
