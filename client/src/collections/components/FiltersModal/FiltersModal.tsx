import React from 'react';
import { ObservationFilter } from '../ObservationFilter/ObservationFilter';
import { GenderFilter } from '../GenderFilter/GenderFilter';
import { VariantFilters } from '../FiltersPanel/FiltersPanel';
import { VariantFilter } from '../VariantFilter/VariantFilter';
import { GameFilter } from '../GameFilter/GameFilter';
import {RadioButtonGroup} from '@consus/react-ui';
import { Collection } from '../../collection.interface';
import Modal from "react-modal";
import { FlexContainer, ModalHeader, Text, Button } from '@consus/react-ui';
import { useNavigate } from 'react-router-dom';
import { useRegions } from '../../../pokes/pokemon.hooks';
import { renderForm, renderRegion, SpecialForm, specialForms } from '../../../pokes/pokemon.utils';
import { useQueryParams } from '../../../core/router.hooks';
import {ComponentPropsWithoutRef} from 'react';
import {cx} from '../../../shared/styles/cx';
import styles from './FiltersModal.module.css';

export const Content = ({className, ...props}: ComponentPropsWithoutRef<'div'>) => (
    <div {...props} className={cx(styles.content, className)}/>
);

const modalStyle = {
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
    const navigate = useNavigate();
    const [regions, isLoadingRegions] = useRegions();
    const { region, isMega, isGigantamax } = useQueryParams();

    const handleRegionChange = (region: string) => {
        navigate({
            search: `region=${region}`
        }, {replace: true});
    }

    const selectedForm = isMega ? SpecialForm.mega : isGigantamax ? SpecialForm.gmax : null;

    const handleFormChange = (form: string) => {
        if(form === SpecialForm.mega) {
            navigate({
                search: `isMega=true`
            }, {replace: true});
        } else if(form === SpecialForm.gmax) {
            navigate({
                search: `isGigantamax=true`
            }, {replace: true});
        }
    }

    const cleanFilters = () => {
        navigate({
            search: ''
        }, {replace: true});
    }

    return (<Modal
        isOpen={isOpen}
        onRequestClose={onClose}
        style={modalStyle}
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
                    selected={selectedForm ?? undefined}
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
                <Button variant={'solid'} onClick={onClose}>Aceptar</Button>
                <Button variant={'outline'} onClick={cleanFilters}>Limpiar</Button>
            </FlexContainer>
        </FlexContainer>
    </Modal>)
};
