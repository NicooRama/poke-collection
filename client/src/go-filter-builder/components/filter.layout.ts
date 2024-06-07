import styled, { css } from "styled-components";
import {Card, CheckOptionsSlider, mobileMediaQuery} from "@consus/react-ui";

export const FilterVariantContainer = styled.div`
    display: flex;
    flex-direction: column;
    gap: ${({theme}: any) => theme.spacing.xs}px;
    border: 1px solid ${({theme}: any) => theme.colors.gray.dark};
    padding: ${({theme}: any) => theme.spacing.sm}px;
    border-radius: ${({theme}: any) => theme.borderRadius}px;
`

export const FilterContainer = styled.div`
    display: flex;
    gap: ${({theme}: any) => theme.spacing.xs}px;
    align-items: center;

    button {
        width: 90px;
        height: 80px;
        display: flex;
        align-items: center;
        justify-content: center;
        text-align: center;
    }
`

export const FilterImage = styled.img`
    width: 50px;
    height: auto;
`

export const FilterCard = styled(Card)<{ active?: boolean }>`
    padding: ${({theme}: any) => theme.spacing.xs}px;
    display: flex;
    gap: ${({theme}: any) => theme.spacing.xs}px;
    flex-direction: row;
    justify-content: center;
    align-items: center;
    height: auto;

    ${({theme, active}: any) =>
    active &&
    css`
                border-color: ${theme.colors.primary};
                outline: solid ${theme.colors.primary.dark};
            `}
    &:hover {
        background-color: ${({theme}: any) => theme.colors.primary.lighten};
    }

    cursor: pointer;
`

export const ImageFilterCard = styled(FilterCard)`
    flex-direction: column;
    width: 54px;
    user-select: none;
    position: relative;
`

export const StyledCheckOptionsSlider = styled(CheckOptionsSlider)`
    overflow: visible;
    flex-wrap: wrap;

    ${mobileMediaQuery} {
        overflow: auto;
        padding: ${({theme}: any) => theme.spacing.xs}px;
        margin: -${({theme}: any) => theme.spacing.xs}px;
        flex-wrap: nowrap;
    }
`

export const SliderContainer = styled.div<{size?: 'medium' | 'large'}>`
    position: relative;
    width: ${({size}) => size === 'large' ? '95%' : '80%'};
`
