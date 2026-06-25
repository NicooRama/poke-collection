import Modal from 'react-modal';
import styled from "styled-components";
import {ModalHeader, Text} from "@consus/react-ui";
import {modalStyles} from "./modal.layout";

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({theme}: any) => theme.spacing.sm}px;
`

const FullImage = styled.img`
  max-width: 85vw;
  max-height: 80vh;
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 6px;
`

interface Props {
    image?: string;
    title?: string;
    isOpen: boolean;
    onClose: () => void;
}

export const VariantImageFullModal = ({image, title, isOpen, onClose}: Props) => {
    return (<Modal
        isOpen={isOpen}
        onRequestClose={onClose}
        style={modalStyles}
    >
        {
            image && (
                <Wrapper>
                    <ModalHeader onClose={onClose}>
                        <Text size={'md'} weight={'semiBold'}>{title}</Text>
                    </ModalHeader>
                    <FullImage src={image} alt={title}/>
                </Wrapper>
            )
        }
    </Modal>)
};
