import { useTranslation } from "react-i18next";
import {Filter, FilterConfigs, FilterShortcut} from "../goFilter.interface";
import {FilterSingleOptionSection} from "../sections/FilterSingleOptionSection/FilterSingleOptionSection";
import {buildSingleOptionStatement, buildSliderStatement, createShortcut} from "../goFilter.builders";
import { TFunction } from "i18next";
import {FilterSliderOptionsSection} from "../sections/FilterSliderOptionsSection/FilterSliderOptionsSection";

export const createInteractableFilter = (t: TFunction): Filter => {
    return {
        name: t('go.filter.interactable.name'),
        key: t('go.filter.interactable.key'),
        id: 'interactable',
    }
}

export const createFriendLevelFilter = (t: TFunction): Filter => {
    return {
        name: t('go.filter.friendLevel.name'),
        key: t('go.filter.friendLevel.key'),
        id: 'friendLevel',
        range: {
            start: 0,
            defaultValue: [0, 0],
            marks: [0, 1, 2, 3, 4],
            end: 4,
        },
        shortcuts: [
            createShortcut(t, 'go.filter.friendLevel.shortcuts', '0', {value: '0'}),
            createShortcut(t, 'go.filter.friendLevel.shortcuts', '1', {value: '1'}),
            createShortcut(t, 'go.filter.friendLevel.shortcuts', '2', {value: '2'}),
            createShortcut(t, 'go.filter.friendLevel.shortcuts', '3', {value: '3'}),
            createShortcut(t, 'go.filter.friendLevel.shortcuts', '4', {value: '4'}),
        ]
    }
}

export const createGiftable = (t: TFunction): Filter => {
    return {
        name: t('go.filter.giftable.name'),
        key: t('go.filter.giftable.key'),
        id: 'giftable',
    }
}

export const createFriendLucky = (t: TFunction): Filter => {
    return {
        name: t('go.filter.friendLucky.name'),
        key: t('go.filter.friendLucky.key'),
        id: 'friendLucky',
    }
}

export const useFriendFilterConfigs = (): FilterConfigs => {
    const {t} = useTranslation();

    const interactable = {
        section: 'friendState',
        layout: 'toggle' as const,
        filter: createInteractableFilter(t),
        initialState: {options: [], value: '', connector: ',', negated: false},
        component: FilterSingleOptionSection,
        componentProps: {
            image: '/poke-collection/assets/go/friend/interactable.png',
        },
        buildValue: buildSingleOptionStatement,
    }

    const giftable = {
        section: 'friendState',
        layout: 'toggle' as const,
        filter: createGiftable(t),
        initialState: {options: [], value: '', connector: ',', negated: false},
        component: FilterSingleOptionSection,
        componentProps: {
            image: '/poke-collection/assets/go/friend/gift.png',
        },
        buildValue: buildSingleOptionStatement,
    }

    const lucky = {
        section: 'friendState',
        layout: 'toggle' as const,
        filter: createFriendLucky(t),
        initialState: {options: [], value: '', connector: ',', negated: false},
        component: FilterSingleOptionSection,
        componentProps: {
            image: '/poke-collection/assets/go/friend/lucky.png',
        },
        buildValue: buildSingleOptionStatement,
    }

    const friendLevelFilter = createFriendLevelFilter(t);

    const friendLevel = {
        section: 'friendLevel',
        layout: 'card' as const,
        filter: friendLevelFilter,
        initialState: {options: [], value: '', connector: ',', negated: false},
        component: FilterSliderOptionsSection,
        componentProps: {
            shortcuts: friendLevelFilter.shortcuts,
            shortcutImageFor: (shortcut: FilterShortcut) => `/poke-collection/assets/go/friend/level${shortcut.id}.png`,
        },
        buildValue: buildSliderStatement,
    }

    return {
        interactable,
        giftable,
        lucky,
        friendLevel
    }
}
