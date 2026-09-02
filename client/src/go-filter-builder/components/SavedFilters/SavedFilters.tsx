import React, {useEffect, useState} from 'react';
import {IconButton, Text, FlexContainer, ModalHeader, TrashButton} from '@consus/react-ui';
import {useTranslation} from 'react-i18next';
import {faCopy} from '@fortawesome/free-solid-svg-icons';
import {UserFilter} from '../../userFilter.interface';
import {UserFilterService} from '../../userFilter.service';
import {toast} from 'react-toastify';
import {useLoggedIn} from '../../../authentication/authentication.hooks';
import Modal from 'react-modal';

import styles from './SavedFilters.module.css';

const modalStyles = {
    content: {
        width: 'auto',
        maxWidth: '600px',
        margin: '0 auto'
    }
};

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
                <div className={styles.container}>
                    {loading && <Text>{t('go.filter.page.saved.loading')}</Text>}
                    {!loading && filters.length === 0 && (
                        <Text size={'sm'}>{t('go.filter.page.saved.empty')}</Text>
                    )}
                    {!loading && filters.length > 0 && (
                        <div className={styles.filterList}>
                            {filters.map((filter) => (
                                <div className={styles.filterItem} key={filter._id}>
                                    <Text className={styles.filterText}
                                        size={'sm'}
                                    >
                                        {filter.filter}
                                    </Text>
                                    <div className={styles.actions}>
                                        <IconButton
                                            icon={faCopy}
                                            onClick={(e) => handleCopyFilter(filter.filter, e)}
                                            size="sm"
                                        />
                                        <TrashButton
                                            circle={false}
                                            variant={'outline'}
                                            onClick={(e) => handleDelete(filter._id, e)}
                                            size="sm"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </FlexContainer>
        </Modal>
    );
};
