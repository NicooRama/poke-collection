import {Text} from "@consus/react-ui";
import styled from "styled-components";
import {getIn} from "formik";
import {Variant} from "../../groups/group.interface";
import {StatusText} from "./StatusText";
import {statusNormalColorMap} from "../pokemon.utils";

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({theme}: any) => theme.spacing.sm}px;
`

const VariantRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({theme}: any) => theme.spacing.xs}px;
  padding: 8px;
  border: 1px solid ${({theme}: any) => theme.colors.border};
  border-radius: 4px;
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
  width: 64px;
  height: 64px;
  object-fit: cover;
  border-radius: 4px;
  border: 2px solid ${({theme, status}: any) => getIn(theme.colors, statusNormalColorMap.get(status) || 'gray.darkest')};
`

interface Props {
    variants: Variant[];
}

export const PokemonVariantsDetails = ({variants}: Props) => {
    const visibleVariants = (variants || []).filter((variant) => variant.images && variant.images.some((image) => !!image));

    if (visibleVariants.length === 0) return null;

    return (<Container>
        <Text size={'sm'}>Variantes</Text>
        {
            visibleVariants.map((variant, index) => (
                <VariantRow key={index}>
                    <VariantHeader>
                        <Text size={'sm'} weight={'semiBold'}>
                            {variant.name}{variant.code ? ` (${variant.code})` : ''}
                        </Text>
                        <StatusText status={variant.status}/>
                    </VariantHeader>
                    <Images>
                        {
                            variant.images
                                .filter((image) => !!image)
                                .map((image, imageIndex) => (
                                    <VariantImage key={imageIndex}
                                                  src={image}
                                                  alt={`${variant.name} ${imageIndex + 1}`}
                                                  status={variant.status}/>
                                ))
                        }
                    </Images>
                </VariantRow>
            ))
        }
    </Container>)
};
