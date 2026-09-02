import React, {useState, useEffect} from 'react';

import {useStickyActive} from "../../../shared/hooks/useStickyActive";
import {Container, Text, Input, IconButton, FlexContainer} from '@consus/react-ui';
import {useTranslation} from 'react-i18next';
import {faCopy, faSave, faBookmark} from '@fortawesome/free-regular-svg-icons';
import {toast} from 'react-toastify';
import {UserFilterService} from '../../userFilter.service';
import {SavedFilters} from '../SavedFilters/SavedFilters';
import {useLoggedIn} from '../../../authentication/authentication.hooks';
import styles from './FilterPreview.module.css';

const previewHeight = 60;

export interface FilterPreviewProps {
    filter: string;
    onFilterChange?: (filter: string) => void;
    "data-testid"?: string;
}

export const FilterPreview = ({filter, onFilterChange, ...props}: FilterPreviewProps) => {
    const {t} = useTranslation();
    const isLoggedIn = useLoggedIn();
    const stickyActive = useStickyActive(previewHeight);
    const [inputValue, setInputValue] = useState(filter);
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        setInputValue(filter);
    }, [filter]);

    const copyFilter = async () => {
        if (!navigator.clipboard) {
            toast.error(t('go.filter.page.copy.error'));
            return;
        }

        try {
            await navigator.clipboard.writeText(inputValue);
            toast.success(t('go.filter.page.copy.success'));
        } catch (e) {
            toast.error(t('go.filter.page.copy.error'));
        }
    }

    const handleInputChange = (value: string) => {
        setInputValue(value);
        onFilterChange?.(value);
    }

    const saveFilter = async () => {
        if (!isLoggedIn) {
            toast.error(t('go.filter.page.save.notLoggedIn'));
            return;
        }

        if (!inputValue || inputValue.trim() === '') {
            toast.error(t('go.filter.page.save.empty'));
            return;
        }

        try {
            await UserFilterService.create(inputValue);
            toast.success(t('go.filter.page.save.success'));
            setRefreshTrigger(prev => prev + 1);
        } catch (e) {
            toast.error(t('go.filter.page.save.error'));
        }
    }

    const openModal = () => {
        if (!isLoggedIn) {
            toast.error(t('go.filter.page.save.notLoggedIn'));
            return;
        }
        setIsModalOpen(true);
    }

    const closeModal = () => {
        setIsModalOpen(false);
    }

    return (<div className={styles.previewContainer} data-sticky={stickyActive || undefined} {...props}>
        <Container>
            <div className={styles.preview} data-sticky={stickyActive || undefined}>
                <FlexContainer className={styles.labelContainer}>
                    <Text size={'sm'} weight={'semiBold'}>{t('go.filter.page.build')}</Text>
                    {isLoggedIn && <IconButton className={styles.savedFiltersButton} variant={'ghost'} icon={faBookmark} onClick={openModal}>{t('go.filter.page.saved.title')}</IconButton>}
                </FlexContainer>
                <div className={styles.inputContainer}>
                    <Input value={inputValue} onTextChange={handleInputChange}/>
                    <IconButton icon={faCopy} onClick={copyFilter}/>
                    {isLoggedIn && <IconButton icon={faSave} onClick={saveFilter}/>}
                </div>
            </div>
            <SavedFilters
                isOpen={isModalOpen}
                onClose={closeModal}
                refreshTrigger={refreshTrigger}
            />
        </Container>
    </div>)
};
