import React from 'react';


import styled, {css} from 'styled-components';
import {useStickyActive} from "../../../shared/hooks/useStickyActive";
import {Container, Text, Input, IconButton} from '@consus/react-ui';
import {useTranslation} from 'react-i18next';
import {faCopy} from '@fortawesome/free-regular-svg-icons';
import {toast} from 'react-toastify';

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

const InputContainer = styled.div`
    display: grid;
    grid-template-columns: 1fr auto;
    gap: ${({theme}: any) => theme.spacing.sm}px;
`

export interface FilterPreviewProps {
    filter: string;
    "data-testid"?: string;
}

export const FilterPreview = ({filter, ...props}: FilterPreviewProps) => {
    const {t} = useTranslation();
    const stickyActive = useStickyActive(previewHeight);

    const copyFilter = async () => {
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
    }

    return (<PreviewContainer isSticky={stickyActive} {...props}>
        <Container>
            <Preview isSticky={stickyActive}>
                <Text size={'sm'} weight={'semiBold'}>{t('go.filter.page.build')}</Text>
                <InputContainer>
                    <Input value={filter}/>
                    <IconButton icon={faCopy} onClick={copyFilter}/>
                </InputContainer>
            </Preview>
        </Container>
    </PreviewContainer>)
};
