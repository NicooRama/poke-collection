import {fontAwesomeToIcon, Icon, SkeletonSquare} from "@consus/react-ui";
import styled, {css} from "styled-components";
import {getIn} from "formik";
import {hasProviders, isOwned, isShipped} from "../pokemon.utils";
import {faBox, faBug, faInfo, faPlus, faStar} from "@fortawesome/free-solid-svg-icons";
import {faVimeoV} from "@fortawesome/free-brands-svg-icons";
import {useState} from "react";
import {Group, PokemonFigure} from "../../groups/group.interface";
import {PokemonCard} from "../../pokes/components/PokemonCard/PokemonCard";
import { marginAndBorderFixCss } from "../../pokes/components/PokemonCard/PokemonCardContainer";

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
    </PokemonCard>)
};
