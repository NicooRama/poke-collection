import styled, {css} from "styled-components";
import {Position} from "../../../groups/group.interface";
import {getIn} from "formik";
import {ThemeColorIndex} from "@consus/react-ui";

export const marginAndBorderFixCss = (position: string) => css`
  margin-right: ${['first', 'middle'].includes(position) ? '-8px' : 'none'};
  margin-left: ${['last', 'middle'].includes(position) ? '-8px' : 'none'};

  border-top-left-radius: ${['first'].includes(position) ? '4px' : '0'};
  border-bottom-left-radius: ${['first'].includes(position) ? '4px' : '0'};

  border-top-right-radius: ${['last'].includes(position) ? '4px' : '0'};
  border-bottom-right-radius: ${['last'].includes(position) ? '4px' : '0'};
`

export const PokemonCardContainer = styled.div<{ position: Position, color: ThemeColorIndex, withMarginsFix?: boolean }>`
  padding: 16px;
  position: relative;
  background-color: ${({theme, color}: any) => getIn(theme.colors, color)};

  &:hover {
    transition-duration: 0.25s;
    background-color: ${({theme}: any) => theme.colors.gray.white};
    opacity: 0.5;
    cursor: pointer;
  }

  ${({position, withMarginsFix = true}: any) => withMarginsFix && marginAndBorderFixCss(position)};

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
