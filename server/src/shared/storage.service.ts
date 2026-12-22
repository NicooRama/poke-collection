import axios from 'axios';
import {config} from "../core/config";

const instance = axios.create({
    baseURL: config.storageApi.url,
    headers: {'x-api-key': config.storageApi.apiKey},
});

const createFolder = (name: string, path: string) => {
    return instance.post('/api/storage/folders', {name, path});
};

const uploadFileByUrl = (name: string, url: string, path: string) => {
    return instance.post('/api/storage/files', {name, url, path});
};

const uploadFileByBase64 = (name: string, data: string, path: string) => {
    return instance.post('/api/storage/files/base64', {name, data, path});
};

export const POKEMON_VARIANT_PATH = "PokeCollection/Pokemons/Tomy";

const uploadPokemonVariantImageByBase64 = (name: string, data: string) => {
    return uploadFileByBase64(name, data, POKEMON_VARIANT_PATH);
};

const uploadPokemonVariantImageByUrl = (name: string, url: string) => {
    return uploadFileByUrl(name, url, POKEMON_VARIANT_PATH);
};

export const GO_BACKGROUND_PATH = "PokeCollection/Pokemons/GoBackgrounds";

/** Los fondos de Pokémon GO se copian desde Bulbapedia para no enlazarlos directo. */
const uploadGoBackgroundImageByBase64 = (name: string, data: string) => {
    return uploadFileByBase64(name, data, GO_BACKGROUND_PATH);
};

export const GO_COSTUME_PATH = "PokeCollection/Pokemons/GoCostumes";

/** Los disfraces que solo tiene Bulbapedia, por el mismo motivo que los fondos. */
const uploadGoCostumeImageByBase64 = (name: string, data: string) => {
    return uploadFileByBase64(name, data, GO_COSTUME_PATH);
};

export const storageService = {
    createFolder,
    uploadGoBackgroundImageByBase64,
    uploadGoCostumeImageByBase64,
    uploadPokemonVariantImageByBase64,
    uploadPokemonVariantImageByUrl,
};
