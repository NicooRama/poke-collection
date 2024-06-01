import {Filter} from "./goFilter.constants";

export const buildSingleOptionStatement = (selected) => {
    const negatedString = selected.negated ? '!' : '';
    return selected.options.length > 0 ? `${negatedString}${selected.options[0].key}` : '';
}

export const buildStatsStatement = (selected) => {
    return selected.options.map((o: Filter) => `${selected.values[o.key].negated ? '!': ''}${selected.values[o.key].value}${o.key}`).join(selected.connector)
}

export const buildOptionsStatement = (selected) => {
    return selected.options.join(selected.connector)
}

export const buildSliderStatement = (sliderSelected) => {
    return sliderSelected.options.length > 0 ? `${sliderSelected.negated ? '!' : ''}${sliderSelected.value}` : '';
}
