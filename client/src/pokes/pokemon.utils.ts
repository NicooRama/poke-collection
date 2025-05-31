import { StrUtils } from "@consus/js-utils";
import {Pokemon} from "../collections/collection.interface";
import {PokemonFigure} from "../groups/group.interface";

export const getPokemonImage = (pokemon: PokemonFigure | Pokemon, variant = 'normal') => {
    if(pokemon?.image && pokemon.image?.[variant]) {
        return pokemon.image[variant]
    }
    return pokemon?.image
}

export const formatName = (name: string) => {
    return StrUtils.firstCapitalize(name.replaceAll('-', ' '))
}

const mapRegionName = {
    'alola': 'Alola',
    'hisui': 'Hisui',
    'paldea': 'Paldea',
    'galar': 'Galar',
    'original': 'Original',
}

export const renderRegion = (region: string) => {
    return mapRegionName[region] || region;
}


export enum SpecialForm {
    mega = 'mega',
    gmax = 'gmax',
}

export const specialForms = [SpecialForm.mega, SpecialForm.gmax];

export const renderForm = (form: string) => {
    return form === SpecialForm.mega ? 'Megas' : form === SpecialForm.gmax ? 'Gigantamaxs' : form;
}
