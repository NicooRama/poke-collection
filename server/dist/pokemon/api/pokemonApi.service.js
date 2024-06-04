"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPokemonFamilyInfo = exports.getEvolutionChain = exports.getSpecie = exports.getPokemon = void 0;
const pokemon_interface_1 = require("../pokemon.interface");
const axios_1 = __importDefault(require("axios"));
const api = axios_1.default.create({
    baseURL: 'https://pokeapi.co/api/v2',
});
const getPokemon = async (idOrName) => {
    const response = await api.get(`/pokemon/${idOrName}`);
    return response.data;
};
exports.getPokemon = getPokemon;
const getSpecie = async (idOrName) => {
    const response = await api.get(`/pokemon-species/${idOrName}`);
    return response.data;
};
exports.getSpecie = getSpecie;
const getEvolutionChain = async (idOrName) => {
    const response = await api.get(`/evolution-chain/${idOrName}`);
    return response.data;
};
exports.getEvolutionChain = getEvolutionChain;
const buildEvolutionFamilyIds = (evolutionChain, family) => {
    const { species, evolves_to } = evolutionChain;
    family.push(getIdFromUrl(species.url));
    if (evolves_to.length > 0) {
        evolves_to.forEach((evolution) => {
            buildEvolutionFamilyIds(evolution, family);
        });
    }
    return family;
};
const getPokemonFamilyInfo = async (id) => {
    const specie = await (0, exports.getSpecie)(id);
    const evolutionChainId = getIdFromUrl(specie.evolution_chain.url);
    if (!evolutionChainId)
        throw new Error('No se pudo obtener la cadena de evolución');
    const evolutionChain = await (0, exports.getEvolutionChain)(Number(evolutionChainId));
    const evolutionOrderedIds = buildEvolutionFamilyIds(evolutionChain.chain, []);
    const species = await Promise.all(evolutionOrderedIds.map(async (pokemonId) => {
        return await (0, exports.getSpecie)(pokemonId);
    }));
    const pokemons = await Promise.all(evolutionOrderedIds.map(async (pokemonId) => {
        return await (0, exports.getPokemon)(pokemonId);
    }));
    species.sort((a, b) => evolutionOrderedIds.indexOf(a.id) - evolutionOrderedIds.indexOf(b.id));
    pokemons.sort((a, b) => evolutionOrderedIds.indexOf(a.id) - evolutionOrderedIds.indexOf(b.id));
    const pokemonFamily = [];
    for (let i = 0; i < pokemons.length; i++) {
        const pokemon = pokemons[i];
        const specie = species[i];
        const evolutionChainId = getIdFromUrl(specie.evolution_chain.url);
        const specieId = specie.id;
        const pokemonData = {
            id: pokemon.id,
            number: pokemon.id,
            name: pokemon.name,
            specieId,
            evolutionChainId,
            generation: getIdFromUrl(specie.generation.url),
            image: {
                normal: pokemon.sprites.other['official-artwork'].front_default,
                shiny: pokemon.sprites.other['official-artwork'].front_shiny,
            },
            region: 'original',
        };
        pokemonFamily.push(pokemonData);
        if (hasOtherRegionVariants(specie)) {
            for (let j = 0; j < pokemon_interface_1.regionTypes.length; j++) {
                const region = pokemon_interface_1.regionTypes[j];
                const regionVariants = getRegionVariants(specie, region);
                if (regionVariants.length === 0)
                    continue;
                for (let k = 0; k < regionVariants.length; k++) {
                    const regionVariant = regionVariants[k];
                    const regionPokemon = await (0, exports.getPokemon)(getIdFromUrl(regionVariant.pokemon.url));
                    const regionPokemonData = {
                        id: regionPokemon.id,
                        number: regionPokemon.id,
                        name: regionPokemon.name,
                        specieId: specieId,
                        evolutionChainId: evolutionChainId,
                        generation: getRegionGeneration(region),
                        image: {
                            normal: regionPokemon.sprites.other['official-artwork'].front_default,
                            shiny: regionPokemon.sprites.other['official-artwork'].front_shiny,
                        },
                        region,
                    };
                    pokemonFamily.push(regionPokemonData);
                }
            }
        }
    }
    return pokemonFamily;
};
exports.getPokemonFamilyInfo = getPokemonFamilyInfo;
const getRegionGeneration = (region) => {
    if (region === 'alola')
        return 7;
    if (region === 'galar' || region === 'hisui')
        return 8;
    if (region === 'paldea')
        return 9;
    return 0;
};
const getRegionVariants = (specie, region) => {
    return specie.varieties.filter((variety) => variety.pokemon.name.includes(`-${region}`));
};
const hasOtherRegionVariants = (specie) => {
    return specie.varieties.some((variety) => pokemon_interface_1.regionTypes.some((region) => variety.pokemon.name.includes(`-${region}`)));
};
const getIdFromUrl = (url) => {
    try {
        return Number(url.split('/').reverse()[1]);
    }
    catch (e) {
        throw new Error(`No se pudo obtener el id del pokemon desde la url [${url}]`);
    }
};
//# sourceMappingURL=pokemonApi.service.js.map