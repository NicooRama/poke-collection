import Slider from "rc-slider";
import 'rc-slider/assets/index.css';
import styled, {css} from "styled-components";
import {FilterSliderUtils} from "./filterSlider.utils";

const StyledSlider = styled(Slider)<{ hideMarkLabels: boolean }>`
    .rc-slider-handle {
        border-color: ${({theme}: any) => theme.colors.primary.dark};

        &:hover {
            border-color: ${({theme}: any) => theme.colors.primary.darkest};
        }

        &:active {
            border-color: ${({theme}: any) => theme.colors.primary.darkest};
            box-shadow: 0 0 5px ${({theme}: any) => theme.colors.primary.darkest};
        }
        &:focus-visible {
            box-shadow: 0 0 5px ${({theme}: any) => theme.colors.primary.darkest};
        }
    }

    .rc-slider-dot-active {
        border-color: ${({theme}: any) => theme.colors.primary.dark};
    }

    .rc-slider-track {
        background-color: ${({theme}: any) => theme.colors.primary.lighten};
    }
    
    //este selector es correcto, la libreria lo implementa asi
    .rc-slider-handle-dragging.rc-slider-handle-dragging.rc-slider-handle-dragging {
        border-color: ${({theme}: any) => theme.colors.primary.darkest};
        box-shadow: 0 0 5px ${({theme}: any) => theme.colors.primary.darkest};
    }

    ${({hideMarkLabels}: any) =>
            hideMarkLabels &&
            css`
                .rc-slider-mark-text {
                    display: none;
                }
            `}
`
export const FilterSlider = ({onChange, ...props}) => {
    const handleChange = ([start,end]) => {
        onChange(FilterSliderUtils.rangeToValue([start, end]));
    }

    return (
        <StyledSlider range
                      allowCross={false}
                      //@ts-ignore
                      onChange={handleChange}
                      {...props}
        />
    )
}
