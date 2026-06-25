import {useState} from "react";
import styled from "styled-components";
import {getIn} from "formik";
import {Text} from "@consus/react-ui";
import {PokemonFigure, Status, Variant} from "../../groups/group.interface";
import {PokemonImage} from "../../pokes/components/PokemonImage/PokemonImage";
import {
    displayPokemon,
    statusColorMap,
    statusNormalColorMap,
    statusStrongestColorMap,
    statusToDisplay
} from "../pokemon.utils";
import {FigureFlags, hasFlags} from "./FigureFlags";
import {VariantImagesModal} from "./VariantImagesModal";

const MAX_VARIANT_MINIATURES = 4;
const STATUS_CYCLE: Status[] = ['pending', 'shipped', 'owned', 'perfect'];

const Tile = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({theme}: any) => theme.spacing.xxs}px;
`

const ImageButton = styled.button<{ status: string }>`
  position: relative;
  width: 76px;
  padding: ${({theme}: any) => theme.spacing.xs}px;
  border: 2px solid ${({theme, status}: any) => getIn(theme.colors, statusNormalColorMap.get(status) || 'gray.darkest')};
  border-radius: ${({theme}: any) => theme.borderRadius}px;
  background-color: ${({theme, status}: any) => getIn(theme.colors, statusColorMap.get(status) || 'gray.lightest')};
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: ${({theme}: any) => theme.boxShadow};
  }
`

const Flags = styled.div`
  position: absolute;
  top: 2px;
  right: 2px;
  display: flex;
  flex-direction: column;
  gap: 1px;
  align-items: center;
`

const Variants = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  gap: 3px;
`

const VariantMini = styled.img<{ status: string }>`
  width: 45px;
  height: 45px;
  object-fit: contain;
  border-radius: 4px;
  border: 1px solid ${({theme, status}: any) => getIn(theme.colors, statusNormalColorMap.get(status) || 'gray.darkest')};
  background-color: ${({theme}: any) => getIn(theme.colors, 'gray.white')};
  cursor: pointer;

  &:hover {
    opacity: 0.7;
  }
`

const VariantOverflow = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: ${({theme}: any) => theme.font.weight.bold};
  background-color: ${({theme}: any) => getIn(theme.colors, 'gray.darkest')};
  color: ${({theme}: any) => getIn(theme.colors, 'gray.white')};
`

const StatusPill = styled.button<{ status: string }>`
  width: auto;
  min-width: 76px;
  padding: 2px 4px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: ${({theme}: any) => theme.font.weight.bold};
  cursor: pointer;
  color: ${({theme, status}: any) => getIn(theme.colors, statusStrongestColorMap.get(status) || 'gray.black')};
  background-color: ${({theme, status}: any) => getIn(theme.colors, statusColorMap.get(status) || 'gray.lightest')};
  border: 1px solid ${({theme, status}: any) => getIn(theme.colors, statusNormalColorMap.get(status) || 'gray.darkest')};

  &:hover {
    filter: brightness(0.97);
  }
`

const Name = styled(Text)`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: center;
`

interface Props {
    pokemon: PokemonFigure;
    onOpen: () => void;
    onStatusChange: (status: Status) => void;
    onRightClick?: () => void;
}

export const FigureTile = ({pokemon, onOpen, onStatusChange, onRightClick}: Props) => {
    const [viewedVariant, setViewedVariant] = useState<Variant | undefined>(undefined);

    const variants = (pokemon.variants || []).filter((variant) => variant.images && variant.images.some((image) => !!image));
    const visibleVariants = variants.slice(0, MAX_VARIANT_MINIATURES);
    const overflowCount = variants.length - visibleVariants.length;

    const cycleStatus = (event: any) => {
        event.stopPropagation();
        const currentIndex = STATUS_CYCLE.indexOf(pokemon.status as Status);
        const nextStatus = STATUS_CYCLE[(currentIndex + 1) % STATUS_CYCLE.length];
        onStatusChange(nextStatus);
    }

    const handleVariantClick = (variant: Variant, event: any) => {
        event.stopPropagation();
        setViewedVariant(variant);
    }

    const handleContextMenu = (event: any) => {
        if (!onRightClick) return;
        event.preventDefault();
        onRightClick();
    }

    return (<Tile>
        <ImageButton type={'button'}
                     status={pokemon.status}
                     onClick={onOpen}
                     onContextMenu={handleContextMenu}
                     title={displayPokemon(pokemon)}>
            {
                hasFlags(pokemon) &&
                <Flags>
                    <FigureFlags pokemon={pokemon} size={11}/>
                </Flags>
            }
            <PokemonImage src={pokemon.image} alt={pokemon.name} size={56}/>
        </ImageButton>
        {
            visibleVariants.length > 0 &&
            <Variants>
                {
                    visibleVariants.map((variant) => (
                        <VariantMini key={variant.variantId}
                                     src={variant.images.find((image) => !!image)}
                                     alt={variant.name}
                                     status={variant.status}
                                     onClick={(event) => handleVariantClick(variant, event)}/>
                    ))
                }
                {overflowCount > 0 && <VariantOverflow>+{overflowCount}</VariantOverflow>}
            </Variants>
        }
        <StatusPill type={'button'}
                    status={pokemon.status}
                    onClick={cycleStatus}
                    title={'Cambiar estado'}>
            {statusToDisplay(pokemon.status)}
        </StatusPill>
        <Name size={'xxs'} color={'fade'}>{displayPokemon(pokemon)}</Name>
        <VariantImagesModal variant={viewedVariant}
                            isOpen={!!viewedVariant}
                            onClose={() => setViewedVariant(undefined)}/>
    </Tile>)
};
