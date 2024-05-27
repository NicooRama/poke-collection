import Slider from "rc-slider";
import 'rc-slider/assets/index.css';
import styled, {css} from "styled-components";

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
    }

    .rc-slider-dot-active {
        border-color: ${({theme}: any) => theme.colors.primary.dark};
    }

    .rc-slider-track {
        background-color: ${({theme}: any) => theme.colors.primary.lighten};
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
        if(start === end) {
            return onChange(start);
        }
        return onChange(`${start}-${end}`);
    }

    return (
        <StyledSlider range
                      allowCross={false}
                      onChange={handleChange}
                      {...props}
        />
    )
}
