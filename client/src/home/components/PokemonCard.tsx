/** @jsxImportSource @emotion/react */

import {fontAwesomeToIcon, Icon, SkeletonSquare, ThemeColorIndex} from "@consus/react-ui-v2";
import {css} from "@emotion/react";
import styled from "@emotion/styled";
import {getIn} from "formik";
import {hasProviders, isOwned, isShipped, statusColorMap} from "../pokemon.utils";
import {faBox, faBug, faInfo, faPlus, faStar} from "@fortawesome/free-solid-svg-icons";
import {faVimeoV} from "@fortawesome/free-brands-svg-icons";
import {useState} from "react";
import {Group, Pokemon, Position} from "../../groups/group.interface";
import {PokemonImage} from "./PokemonImage/PokemonImage";

const marginAndBorderFixCss = (position: string) => css`
  margin-right: ${['first', 'middle'].includes(position) ? '-8px' : 'auto'};
  margin-left: ${['last', 'middle'].includes(position) ? '-8px' : 'auto'};

  border-top-left-radius: ${['first'].includes(position) ? '4px' : '0'};
  border-bottom-left-radius: ${['first'].includes(position) ? '4px' : '0'};

  border-top-right-radius: ${['last'].includes(position) ? '4px' : '0'};
  border-bottom-right-radius: ${['last'].includes(position) ? '4px' : '0'};

`

const Container = styled.div<{ position: Position, color: ThemeColorIndex }>`
  padding: 16px;
  position: relative;
  background-color: ${({theme, color}: any) => getIn(theme.colors, color)};

  &:hover {
    transition-duration: 0.25s;
    background-color: ${({theme}: any) => theme.colors.gray.white};
    opacity: 0.5;
    cursor: pointer;
  }

  ${({position}: any) => marginAndBorderFixCss(position)};

  ${({theme, position}: any) =>
          position === 'unique' &&
          css`
            border: 1px solid ${theme.colors.gray.darkest};
            border-radius: 4px;
          `}

  ${({theme, position}: any) =>
          position === 'first' &&
          css`
            border-top: 1px solid ${theme.colors.gray.darkest};
            border-left: 1px solid ${theme.colors.gray.darkest};
            border-bottom: 1px solid ${theme.colors.gray.darkest};
          `}

  ${({theme, position}: any) =>
          position === 'last' &&
          css`
            border-top: 1px solid ${theme.colors.gray.darkest};
            border-right: 1px solid ${theme.colors.gray.darkest};
            border-bottom: 1px solid ${theme.colors.gray.darkest};
          `}

  ${({theme, position}: any) =>
          position === 'middle' &&
          css`
            border-top: 1px solid ${theme.colors.gray.darkest};
            border-bottom: 1px solid ${theme.colors.gray.darkest};
          `}

`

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

const PokemonCardSkeleton = styled(SkeletonSquare)<{position: string}>`
  width: fill-available;
  border-radius: 0;
  ${({position}: any) => marginAndBorderFixCss(position)};
`

interface Props {
    pokemon: Pokemon;
    group: Group;
    onMiddleClick: () => void;
    onClick: (pokemon: Pokemon, event?: any) => void;
    onRightClick: (pokemon: Pokemon, event?: any) => void;
}

export const PokemonCard = ({pokemon, group, onClick, onMiddleClick, onRightClick}: Props) => {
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

    if(updating) return <PokemonCardSkeleton position={pokemon.position} height={'auto'} />;

    return (<Container position={pokemon.position}
                       color={statusColorMap.get(pokemon.status) as ThemeColorIndex}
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
        <PokemonImage src={pokemon.image} alt={pokemon.name}/>
        {
            !isOwned(group) && !isShipped(group) && pokemon.position === 'last' &&
            <ControlGroupButton onClick={onGroupClick} hasInfo={hasProviders(group)}>
                <Icon icon={fontAwesomeToIcon(hasProviders(group) ? faInfo : faPlus)}
                      color={hasProviders(group) ? 'gray.darkest' : 'gray.white'} width={12} height={12}/>
            </ControlGroupButton>
        }
    </Container>)
};
