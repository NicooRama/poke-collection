import React, {useState, useEffect} from 'react';


import styled, {css} from 'styled-components';
import {useStickyActive} from "../../../shared/hooks/useStickyActive";
import {Container, Text, Input, IconButton, FlexContainer} from '@consus/react-ui';
import {useTranslation} from 'react-i18next';
import {faCopy, faSave, faBookmark} from '@fortawesome/free-regular-svg-icons';
import {toast} from 'react-toastify';
import {UserFilterService} from '../../userFilter.service';
import {SavedFilters} from '../SavedFilters/SavedFilters';
import {useLoggedIn} from '../../../authentication/authentication.hooks';

const previewHeight = 60;

const PreviewContainer = styled.div<{ isSticky: boolean }>`
    position: sticky;
    top: ${previewHeight}px;
    z-index: 2;
    background-color: ${({theme}) => theme.colors.body};

    ${({isSticky}: any) =>
            isSticky &&
            css`
                box-shadow: 0px 4px 9px -3px rgba(0, 0, 0, 0.25);
            `}
`

const Preview = styled.div<{ isSticky: boolean }>`
    border: 1px solid ${({theme}: any) => theme.colors.gray.dark};
    padding: ${({theme}: any) => theme.spacing.sm}px;
    border-radius: ${({theme}: any) => theme.borderRadius}px;
    display: flex;
    flex-direction: column;
    gap: ${({theme}: any) => theme.spacing.xs}px;

    ${({isSticky}: any) =>
            isSticky &&
            css`
                border-width: 0;
            `}
}
`

const LabelContainer = styled(FlexContainer)`
    justify-content: space-between;
    align-items: center;
`

const SavedFiltersButton = styled(IconButton)`
    padding: ${({theme}: any) => theme.spacing.xxs}px;   
`

const InputContainer = styled.div`
    display: grid;
    grid-template-columns: 1fr auto auto;
    gap: ${({theme}: any) => theme.spacing.sm}px;
`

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

    return (<PreviewContainer isSticky={stickyActive} {...props}>
        <Container>
            <Preview isSticky={stickyActive}>
                <LabelContainer>
                    <Text size={'sm'} weight={'semiBold'}>{t('go.filter.page.build')}</Text>
                    {isLoggedIn && <SavedFiltersButton variant={'tertiary'} icon={faBookmark} onClick={openModal}>{t('go.filter.page.saved.title')}</SavedFiltersButton>}
                </LabelContainer>
                <InputContainer>
                    <Input value={inputValue} onTextChange={handleInputChange}/>
                    <IconButton icon={faCopy} onClick={copyFilter}/>
                    {isLoggedIn && <IconButton icon={faSave} onClick={saveFilter}/>}
                </InputContainer>
            </Preview>
            <SavedFilters
                isOpen={isModalOpen}
                onClose={closeModal}
                refreshTrigger={refreshTrigger}
            />
        </Container>
    </PreviewContainer>)
};
