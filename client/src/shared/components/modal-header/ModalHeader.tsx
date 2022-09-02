/** @jsxImportSource @emotion/react */
import React from 'react';
import styled from "@emotion/styled";
import {faTimes} from "@fortawesome/free-solid-svg-icons";
import {ButtonWrapper, fontAwesomeToIcon, Icon} from '@consus/react-ui-v2';

const Container = styled.div`
  display: flex;
  flex-direction: row;
  gap: 12px;
  align-items: center;
`

const StyledButtonWrapper = styled(ButtonWrapper as any)`
  margin-left: auto;
`

interface Props {
    onClose: () => void;
    children: any;
}

export const ModalHeader = ({
                                onClose,
                                children,
                            }: Props) => {
    return (<Container>
        {children}
        <StyledButtonWrapper onClick={onClose}>
            <Icon icon={fontAwesomeToIcon(faTimes)} color={'gray.darkest'}/>
        </StyledButtonWrapper>
    </Container>)
};
