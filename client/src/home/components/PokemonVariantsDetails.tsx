import {Text} from "@consus/react-ui";
import {useState} from "react";
import styled from "styled-components";
import {getIn} from "formik";
import {Status, Variant} from "../../groups/group.interface";
import {StatusText} from "./StatusText";
import {statusNormalColorMap} from "../pokemon.utils";
import {StatusTagList} from "../../core/components/StatusFilter/StatusTagList";
import {VariantImageFullModal} from "./VariantImageFullModal";

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({theme}: any) => theme.spacing.xs}px;
`

const SectionLabel = styled(Text)`
  text-transform: uppercase;
  letter-spacing: 0.04em;
`

const VariantRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({theme}: any) => theme.spacing.xs}px;
  padding: ${({theme}: any) => theme.spacing.sm}px;
  border: 1px solid ${({theme}: any) => theme.colors.border};
  border-radius: ${({theme}: any) => theme.borderRadius}px;
  background-color: ${({theme}: any) => theme.colors.card.background};
`

const VariantHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({theme}: any) => theme.spacing.sm}px;
`

const Images = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({theme}: any) => theme.spacing.xs}px;
`

const VariantImage = styled.img<{ status: string }>`
  width: 150px;
  height: auto;
  object-fit: contain;
  border-radius: 6px;
  border: 1px solid ${({theme, status}: any) => getIn(theme.colors, statusNormalColorMap.get(status) || 'border')};
  cursor: pointer;
  transition: opacity 0.15s ease;

  &:hover {
    opacity: 0.7;
  }
`

interface Props {
    variants: Variant[];
    onStatusChange?: (variant: Variant, status: Status) => void;
}

export const PokemonVariantsDetails = ({variants, onStatusChange}: Props) => {
    const [viewedImage, setViewedImage] = useState<{ src: string; title: string } | undefined>(undefined);

    const visibleVariants = (variants || []).filter((variant) => variant.images && variant.images.some((image) => !!image));

    if (visibleVariants.length === 0) return null;

    return (<Container>
        <SectionLabel size={'xxs'} color={'fade'}>Variantes</SectionLabel>
        {
            visibleVariants.map((variant) => (
                <VariantRow key={variant.variantId}>
                    <VariantHeader>
                        <Text size={'sm'} weight={'semiBold'}>
                            {variant.name}{variant.code ? ` (${variant.code})` : ''}
                        </Text>
                        {!onStatusChange && <StatusText status={variant.status}/>}
                    </VariantHeader>
                    {
                        onStatusChange &&
                        <StatusTagList selected={variant.status}
                                       size={'xs'}
                                       onChange={(status: any) => onStatusChange(variant, status.value)}/>
                    }
                    <Images>
                        {
                            variant.images
                                .filter((image) => !!image)
                                .map((image, imageIndex) => (
                                    <VariantImage key={imageIndex}
                                                  src={image}
                                                  alt={`${variant.name} ${imageIndex + 1}`}
                                                  status={variant.status}
                                                  onClick={() => setViewedImage({
                                                      src: image,
                                                      title: `${variant.name}${variant.code ? ` (${variant.code})` : ''}`,
                                                  })}/>
                                ))
                        }
                    </Images>
                </VariantRow>
            ))
        }
        <VariantImageFullModal image={viewedImage?.src}
                               title={viewedImage?.title}
                               isOpen={!!viewedImage}
                               onClose={() => setViewedImage(undefined)}/>
    </Container>)
};
