import Modal from 'react-modal';
import styled from "styled-components";
import {mobileMediaQuery, ModalHeader, Text} from "@consus/react-ui";
import {ModalContainer, modalStyles} from "./modal.layout";
import {Variant} from "../../groups/group.interface";

const StyledModalContainer = styled(ModalContainer)`
  width: fit-content;
  max-width: 910px;
`

const ImagesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  grid-gap: ${({theme}: any) => theme.spacing.sm}px;

  ${mobileMediaQuery} {
    grid-template-columns: 1fr;
  }
`

const VariantImage = styled.img`
  width: 100%;
  height: auto;
  border-radius: 4px;
`

interface Props {
    variant?: Variant;
    isOpen: boolean;
    onClose: () => void;
}

export const VariantImagesModal = ({variant, isOpen, onClose}: Props) => {
    return (<Modal
        isOpen={isOpen}
        onRequestClose={onClose}
        style={modalStyles}
    >
        {
            variant && (
                <StyledModalContainer>
                    <ModalHeader onClose={onClose}>
                        <Text size={'md'} weight={'semiBold'}>
                            {variant.name}{variant.code ? ` (${variant.code})` : ''}
                        </Text>
                    </ModalHeader>
                    <ImagesGrid>
                        {
                            variant.images
                                .filter((image) => !!image)
                                .map((image, index) => (
                                    <VariantImage key={index} src={image} alt={`${variant.name} ${index + 1}`}/>
                                ))
                        }
                    </ImagesGrid>
                </StyledModalContainer>
            )
        }
    </Modal>)
};
