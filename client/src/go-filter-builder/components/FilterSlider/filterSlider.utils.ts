export const FilterSliderUtils = {
    rangeToValue: ([start, end]) => {
        if(start === end) {
            return start;
        }
        return `${start}-${end}`;
    }
}
