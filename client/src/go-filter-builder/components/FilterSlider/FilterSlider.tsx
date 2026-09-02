import Slider from "rc-slider";
import 'rc-slider/assets/index.css';
import {FilterSliderUtils} from "./filterSlider.utils";
import styles from "./FilterSlider.module.css";

export const FilterSlider = ({onChange, hideMarkLabels, ...props}: any) => {
    const handleChange = ([start, end]: [number, number]) => {
        onChange(FilterSliderUtils.rangeToValue([start, end]));
    }

    return (
        <Slider range
                allowCross={false}
                className={styles.slider}
                data-hide-mark-labels={hideMarkLabels || undefined}
                //@ts-ignore
                onChange={handleChange}
                {...props}
        />
    )
}
