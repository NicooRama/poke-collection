import React, {useEffect, useState} from 'react';
import styled from 'styled-components';
import {Button, IconButton, Text, FlexContainer, ModalHeader, TrashButton} from '@consus/react-ui';
import {useTranslation} from 'react-i18next';
import {faTrash, faCopy} from '@fortawesome/free-solid-svg-icons';
import {UserFilter} from '../../userFilter.interface';
import {UserFilterService} from '../../userFilter.service';
import {toast} from 'react-toastify';
import {useLoggedIn} from '../../../authentication/authentication.hooks';
import Modal from 'react-modal';

const modalStyles = {
    content: {
        width: 'auto',
        maxWidth: '600px',
        margin: '0 auto'
    }
};

const Container = styled.div`
    display: flex;
    flex-direction: column;
    gap: ${({theme}: any) => theme.spacing.md}px;
`;

const FilterList = styled.div`
    display: flex;
    flex-direction: column;
    gap: ${({theme}: any) => theme.spacing.xs}px;
`;

const FilterItem = styled.div`
    display: grid;
    grid-template-columns: 1fr auto;
    gap: ${({theme}: any) => theme.spacing.sm}px;
    align-items: center;
    padding: ${({theme}: any) => theme.spacing.sm}px;
    border: 1px solid ${({theme}: any) => theme.colors.gray.dark};
    border-radius: ${({theme}: any) => theme.borderRadius}px;
    transition: background-color 0.2s;
`;

const FilterText = styled(Text)`
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    cursor: pointer;
`;

const Actions = styled.div`
    display: flex;
    gap: ${({theme}: any) => theme.spacing.xs}px;
`;

export interface SavedFiltersProps {
    isOpen: boolean;
    onClose: () => void;
    refreshTrigger?: number;
    "data-testid"?: string;
}

export const SavedFilters = ({isOpen, onClose, refreshTrigger, ...props}: SavedFiltersProps) => {
    const {t} = useTranslation();
    const isLoggedIn = useLoggedIn();
    const [filters, setFilters] = useState<UserFilter[]>([]);
    const [loading, setLoading] = useState(false);

    const loadFilters = async () => {
        if (!isLoggedIn) {
            return;
        }

        try {
            setLoading(true);
            const data = await UserFilterService.all();
            setFilters(data);
        } catch (e) {
            toast.error(t('go.filter.page.saved.load.error'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadFilters();
    }, [refreshTrigger, isLoggedIn]);

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            await UserFilterService.remove(id);
            setFilters(filters.filter(f => f._id !== id));
            toast.success(t('go.filter.page.saved.delete.success'));
        } catch (e) {
            toast.error(t('go.filter.page.saved.delete.error'));
        }
    };

    const handleCopyFilter = async (filter: string, e: React.MouseEvent) => {
        e.stopPropagation();

        if (!navigator.clipboard) {
            toast.error(t('go.filter.page.copy.error'));
            return;
        }

        try {
            await navigator.clipboard.writeText(filter);
            toast.success(t('go.filter.page.copy.success'));
        } catch (e) {
            toast.error(t('go.filter.page.copy.error'));
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onRequestClose={onClose}
            style={modalStyles}
            {...props}
        >
            <FlexContainer direction={'column'}>
                <ModalHeader onClose={onClose}>
                    <Text size={'lg'}>{t('go.filter.page.saved.title')}</Text>
                </ModalHeader>
                <Container>
                    {loading && <Text>{t('go.filter.page.saved.loading')}</Text>}
                    {!loading && filters.length === 0 && (
                        <Text size={'sm'}>{t('go.filter.page.saved.empty')}</Text>
                    )}
                    {!loading && filters.length > 0 && (
                        <FilterList>
                            {filters.map((filter) => (
                                <FilterItem key={filter._id}>
                                    <FilterText
                                        size={'sm'}
                                    >
                                        {filter.filter}
                                    </FilterText>
                                    <Actions>
                                        <IconButton
                                            icon={faCopy}
                                            onClick={(e) => handleCopyFilter(filter.filter, e)}
                                            size="sm"
                                        />
                                        <TrashButton
                                            circle={false}
                                            icon={faTrash}
                                            variant={'secondary'}
                                            onClick={(e) => handleDelete(filter._id, e)}
                                            size="sm"
                                        />
                                    </Actions>
                                </FilterItem>
                            ))}
                        </FilterList>
                    )}
                </Container>
            </FlexContainer>
        </Modal>
    );
};
