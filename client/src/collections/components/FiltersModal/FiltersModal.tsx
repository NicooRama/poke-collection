import React from 'react';


import styled from 'styled-components';
import { ObservationFilter } from '../ObservationFilter/ObservationFilter';
import { GenderFilter } from '../GenderFilter/GenderFilter';
import { VariantFilters } from '../FiltersPanel/FiltersPanel';
import { VariantFilter } from '../VariantFilter/VariantFilter';
import { GameFilter } from '../GameFilter/GameFilter';
import { mobileMediaQuery, RadioButtonGroup } from '@consus/react-ui'
import { Collection } from '../../collection.interface';
import Modal from "react-modal";
import { FlexContainer, ModalHeader, Text, Button } from '@consus/react-ui';
import { useHistory } from 'react-router-dom';
import { useRegions } from '../../../pokes/pokemon.hooks';
import { renderForm, renderRegion, SpecialForm, specialForms } from '../../../pokes/pokemon.utils';
import { useQueryParams } from '../../../core/router.hooks';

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
    const { region, isMega, isGigantamax } = useQueryParams();

    const handleRegionChange = (region: string) => {
        history.replace({
            search: `region=${region}`
        });
    }

    const selectedForm = isMega ? SpecialForm.mega : isGigantamax ? SpecialForm.gmax : null;

    const handleFormChange = (form: string) => {
        if(form === SpecialForm.mega) {
            history.replace({
                search: `isMega=true`
            });
        } else if(form === SpecialForm.gmax) {
            history.replace({
                search: `isGigantamax=true`
            });
        }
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
                    selected={region}
                />
            </FlexContainer>
            <FlexContainer direction={'column'}>
                <Text size={'sm'}>Mostrar solo</Text>
                <RadioButtonGroup
                    options={specialForms}
                    render={renderForm}
                    onCheck={handleFormChange}
                    selected={selectedForm}
                />
            </FlexContainer>
            <FlexContainer direction={'column'}>
                <Text size={'sm'}>Juego</Text>
                <GameFilter />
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
