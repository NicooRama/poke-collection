import { StrUtils } from "@consus/js-utils";
import {Filter, FilterConfigs} from "./goFilter.interface";
import { TFunction } from "i18next";

export const buildSingleOptionStatement = (selected) => {
    const negatedString = selected.negated ? '!' : '';
    return selected.options.length > 0 ? `${negatedString}${selected.options[0].key}` : '';
}

export const buildStatsStatement = (selected) => {
    return selected.options.map((o: Filter) => `${selected.values[o.id].negated ? '!': ''}${selected.values[o.id].value}${o.key}`).join(selected.connector)
}

export const buildOptionsStatement = (selected) => {
    return selected.options.join(selected.connector)
}

export const buildSliderStatement = (sliderSelected) => {
    return sliderSelected.options.length > 0 ? `${sliderSelected.negated ? '!' : ''}${sliderSelected.value}` : '';
}

export const buildFilter = (filtersConfig: FilterConfigs, filtersSelected: any, connectors: string[]) => {
    const filterConfigKeys = Object.keys(filtersConfig);

    let search = '';
    const statements = filterConfigKeys.map(key => filtersConfig[key].buildValue(filtersSelected[key]));
    search = statements.map((s, i) => {
        if (!s || s === '&' || s === ',') return '';
        return `${s}${connectors[i]}`
    }).join('');
    search = StrUtils.removeLastChar(search);
    return search;
}

export const createOptionWithLabel = (translator: TFunction, baseTranslationKey: string, id: string, options: any = {negated: false}) => {
    return {
        id,
        label: translator(`${baseTranslationKey}.${id}.label`),
        value: translator(`${baseTranslationKey}.${id}.value`),
        ...options
    }
}

export const createOptionWithNameAndKey = (translator: TFunction, baseTranslationKey: string, id: string, options: any = {negated: false}) => {
    return {
        id,
        name: translator(`${baseTranslationKey}.${id}.name`),
        key: translator(`${baseTranslationKey}.${id}.key`),
        ...options
    }
}

export const createShortcut = (translator: TFunction, baseTranslationKey: string, id: string, options: any = {negated: false}) => {
    return {
        id,
        label: translator(`${baseTranslationKey}.${id}.label`),
        key: translator(`${baseTranslationKey}.${id}.key`),
        ...options
    }
}
