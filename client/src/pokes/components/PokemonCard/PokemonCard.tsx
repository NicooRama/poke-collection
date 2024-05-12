import React from 'react';
import {css} from "styled-components";
import styled from "styled-components";
import {PokemonFigure, Position} from "../../../groups/group.interface";
import {getIn} from "formik";
import {ThemeColorIndex, Text} from "@consus/react-ui";
import {Pokemon} from "../../../collections/collection.interface";
import {statusColorMap} from "../../../home/pokemon.utils";
import {PokemonImage} from "../PokemonImage/PokemonImage";
import {getPokemonImage} from "../../pokemon.utils";


export const marginAndBorderFixCss = (position: string) => css`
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

const PokemonId = styled(Text).attrs({size: 'xxs'})`
    position: absolute;
    top: 4px;
    right: 4px;
    color: ${({theme}: any) => theme.colors.gray.darkest};
`

export interface PokemonCardProps {
    pokemon: PokemonFigure | Pokemon;
    imageVariant?: 'normal' | 'shiny'
    children?: any;
    "data-testid"?: string;
    [props: string]: any;
}

export const PokemonCard = ({children, pokemon, variants, imageVariant = 'normal', ...props}:PokemonCardProps) => {
    return (<Container data-testid={'pokemon-card'}
                       position={pokemon.position}
                       color={statusColorMap.get(pokemon.status) as ThemeColorIndex}
                       {...props}>
        {children}
        <PokemonImage src={getPokemonImage(pokemon, imageVariant)}
                      alt={pokemon.name}/>
        {
            !!((pokemon as Pokemon).specieId || pokemon.id) && <PokemonId>{(pokemon as Pokemon).specieId || pokemon.id}</PokemonId>
        }
    </Container>)
};
;
