import {fontAwesomeToIcon, Icon, SkeletonSquare} from "@consus/react-ui";
import styled, {css} from "styled-components";
import {getIn} from "formik";
import {hasProviders, isOwned, isShipped, statusNormalColorMap} from "../pokemon.utils";
import {faBox, faBug, faInfo, faPlus, faStar} from "@fortawesome/free-solid-svg-icons";
import {faVimeoV} from "@fortawesome/free-brands-svg-icons";
import {useState} from "react";
import {Group, PokemonFigure, Variant} from "../../groups/group.interface";
import {PokemonCard} from "../../pokes/components/PokemonCard/PokemonCard";
import { marginAndBorderFixCss } from "../../pokes/components/PokemonCard/PokemonCardContainer";
import {VariantImagesModal} from "./VariantImagesModal";

const InfoIcon = styled(Icon as any)`
  position: absolute;
  top: -10px;
  left: -10px;
  line-height: 0;
  background-color: ${({theme}: any) => getIn(theme.colors, 'gray.darkest')};
  border: 1px solid ${({theme}: any) => getIn(theme.colors, 'gray.darkest')};
  padding: 4px;
  border-radius: 50px;

  &:hover {
    background-color: ${({theme}: any) => getIn(theme.colors, 'success.darkest')};
  }
`

const ControlGroupButton = styled.div<{ hasInfo: boolean }>`
  position: absolute;
  right: -10px;
  bottom: -10px;
  line-height: 0;
  background-color: ${({theme, hasInfo}: any) => hasInfo ? 'white' : getIn(theme.colors, 'gray.darkest')};
  padding: 4px;
  border-radius: 50px;

  &:hover {
    background-color: ${({theme}: any) => getIn(theme.colors, 'success.darkest')};
  }

  ${({theme, hasInfo}: any) =>
          hasInfo &&
          css`
            border: 1px solid ${theme.colors.gray.dakest};

            &:hover {
              background-color: ${theme.colors.info.light};
            }
          `}
`

const VariantIcons = styled.div`
  position: absolute;
  top: 5px;
  left: 5px;
  display: flex;
  gap: ${({theme}: any) => theme.spacing.xxs}px;
  align-items: center;
`

const VariantMiniatures = styled.div`
  position: absolute;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 2px;
  bottom: 4px;
  width: 90%;
  left: 0;
  right: 0;
  margin-left: auto;
  margin-right: auto;
`

const VariantMiniature = styled.img<{ status: string }>`
  width: 28px;
  height: 28px;
  object-fit: cover;
  border-radius: 3px;
  border: 2px solid ${({theme, status}: any) => getIn(theme.colors, statusNormalColorMap.get(status) || 'gray.darkest')};
  background-color: ${({theme}: any) => getIn(theme.colors, 'gray.white')};

  &:hover {
    opacity: 0.7;
  }
`

const VariantOverflowBadge = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 3px;
  font-size: 11px;
  background-color: ${({theme}: any) => getIn(theme.colors, 'gray.darkest')};
  color: ${({theme}: any) => getIn(theme.colors, 'gray.white')};
`

const MAX_VARIANT_MINIATURES = 4;

const PokemonCardSkeleton = styled(SkeletonSquare)<{ position: string }>`
  width: fill-available;
  border-radius: 0;
  ${({position}: any) => marginAndBorderFixCss(position)};
`

interface Props {
    pokemon: PokemonFigure;
    group: Group;
    onMiddleClick: () => void;
    onClick: (pokemon: PokemonFigure, event?: any) => void;
    onRightClick: (pokemon: PokemonFigure, event?: any) => void;
}

export const PokemonFigureCard = ({pokemon, group, onClick, onMiddleClick, onRightClick}: Props) => {
    const [updating, setUpdating] = useState(false);
    const [viewedVariant, setViewedVariant] = useState<Variant | undefined>(undefined);

    const variants = (pokemon.variants || []).filter((variant) => variant.images && variant.images.some((image) => !!image));
    const visibleVariants = variants.slice(0, MAX_VARIANT_MINIATURES);
    const overflowCount = variants.length - visibleVariants.length;

    const handleVariantClick = (variant: Variant, event: any) => {
        event.stopPropagation();
        setViewedVariant(variant);
    }

    const onGroupClick = (event: any) => {
        event.stopPropagation();
        onMiddleClick();
    }

    const handleRightClick = async (event: any) => {
        event.preventDefault();
        event.stopPropagation();
        setUpdating(true);
        try {
            await onRightClick(pokemon, event);
        } finally {
            setUpdating(false);
        }
    }

    if (updating) return <PokemonCardSkeleton position={pokemon.position} height={'auto'}/>;

    return (<PokemonCard
        pokemon={pokemon}
        onMouseDown={(event) => {
            event.button === 1 && onMiddleClick()
        }}
        onClick={(event) => onClick(pokemon, event)}
        onContextMenu={handleRightClick}
    >
        {
            pokemon.status !== 'owned' && pokemon.status !== 'shipped' && hasProviders(pokemon) &&
            <InfoIcon icon={fontAwesomeToIcon(faInfo)}
                      color={'gray.white'} width={12} height={12}/>
        }
        <VariantIcons>
            {pokemon.isOriginal && <Icon icon={fontAwesomeToIcon(faStar)} width={12} height={12} color={'gray.black'}/>}
            {pokemon.isVintage &&
                <Icon icon={fontAwesomeToIcon(faVimeoV)} width={12} height={12} color={'gray.black'}/>}
            {pokemon.withBox && <Icon icon={fontAwesomeToIcon(faBox)} width={12} height={12} color={'gray.black'}/>}
            {pokemon.isBootLeg && <Icon icon={fontAwesomeToIcon(faBug)} width={12} height={12} color={'gray.black'}/>}
        </VariantIcons>
        {
            !isOwned(group) && !isShipped(group) && pokemon.position === 'last' &&
            <ControlGroupButton onClick={onGroupClick} hasInfo={hasProviders(group)}>
                <Icon icon={fontAwesomeToIcon(hasProviders(group) ? faInfo : faPlus)}
                      color={hasProviders(group) ? 'gray.darkest' : 'gray.white'} width={12} height={12}/>
            </ControlGroupButton>
        }
        {
            visibleVariants.length > 0 &&
            <VariantMiniatures>
                {
                    visibleVariants.map((variant, index) => (
                        <VariantMiniature key={index}
                                          src={variant.images.find((image) => !!image)}
                                          alt={variant.name}
                                          status={variant.status}
                                          onClick={(event) => handleVariantClick(variant, event)}/>
                    ))
                }
                {overflowCount > 0 && <VariantOverflowBadge>+{overflowCount}</VariantOverflowBadge>}
            </VariantMiniatures>
        }
        <VariantImagesModal variant={viewedVariant}
                            isOpen={!!viewedVariant}
                            onClose={() => setViewedVariant(undefined)}/>
    </PokemonCard>)
};
