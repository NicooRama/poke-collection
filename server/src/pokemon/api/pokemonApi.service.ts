import {Pokemon, regionTypes} from "../pokemon.interface";
import axios from 'axios';

const api = axios.create({
    baseURL: 'https://pokeapi.co/api/v2',
});

export const getPokemon = async (idOrName: string | number): Promise<any> => {
    const response = await api.get(`/pokemon/${idOrName}`);
    return response.data
}

export const getSpecie = async (idOrName: number): Promise<any> => {
    const response = await api.get(`/pokemon-species/${idOrName}`);
    return response.data
}

export const getEvolutionChain = async (idOrName: number): Promise<any> => {
    const response = await api.get(`/evolution-chain/${idOrName}`);
    return response.data
}

const buildEvolutionFamilyIds = (evolutionChain, family: number[]) => {
    const { species, evolves_to } = evolutionChain;
    family.push(getIdFromUrl(species.url));
    if(evolves_to.length > 0) {
        evolves_to.forEach((evolution) => {
            buildEvolutionFamilyIds(evolution, family);
        });
    }
    return family;
}

export const getPokemonFamilyInfo = async (id: number): Promise<Pokemon[]> => {
    const specie = await getSpecie(id);
    const evolutionChainId = getIdFromUrl(specie.evolution_chain.url);
    if(!evolutionChainId) throw new Error('No se pudo obtener la cadena de evolución');
    const evolutionChain = await getEvolutionChain(Number(evolutionChainId));

    const evolutionOrderedIds = buildEvolutionFamilyIds(evolutionChain.chain, []);
    const species: any[] = await Promise.all(evolutionOrderedIds.map(async (pokemonId) => {
        return await getSpecie(pokemonId);
    }));
    const pokemons: any[] = await Promise.all(evolutionOrderedIds.map(async (pokemonId) => {
        return await getPokemon(pokemonId);
    }));
    species.sort((a, b) => evolutionOrderedIds.indexOf(a.id) - evolutionOrderedIds.indexOf(b.id));
    pokemons.sort((a, b) => evolutionOrderedIds.indexOf(a.id) - evolutionOrderedIds.indexOf(b.id));

    const pokemonFamily: Pokemon[] = [];

    for(let i = 0; i < pokemons.length; i++) {
        const pokemon = pokemons[i];
        const specie = species[i];
        const evolutionChainId = getIdFromUrl(specie.evolution_chain.url);
        const specieId = specie.id;
        const pokemonData: Pokemon = {
            id: pokemon.id,
            number: pokemon.id,
            name: pokemon.name,
            specieId,
            evolutionChainId,
            generation: getIdFromUrl(specie.generation.url),
            image: {
                normal: pokemon.sprites.other['official-artwork'].front_default,
                shiny: (pokemon.sprites.other['official-artwork'] as any).front_shiny,
            },
            region: 'original',
        };
        pokemonFamily.push(pokemonData);
        if(hasOtherRegionVariants(specie)) {
            for(let j = 0; j < regionTypes.length; j++) {
                const region = regionTypes[j];
                const regionVariants = getRegionVariants(specie, region);
                if(regionVariants.length === 0) continue;
                for(let k=0; k<regionVariants.length; k++) {
                    const regionVariant = regionVariants[k];
                    const regionPokemon = await getPokemon(getIdFromUrl(regionVariant.pokemon.url));
                    const regionPokemonData: Pokemon = {
                        id: regionPokemon.id,
                        number: regionPokemon.id,
                        name: regionPokemon.name,
                        specieId: specieId,
                        evolutionChainId: evolutionChainId,
                        generation: getRegionGeneration(region),
                        image: {
                            normal: regionPokemon.sprites.other['official-artwork'].front_default,
                            shiny: (regionPokemon.sprites.other['official-artwork'] as any).front_shiny,
                        },
                        region,
                    };
                    pokemonFamily.push(regionPokemonData);
                }
            }
        }
    }

    return pokemonFamily;
}

const getRegionGeneration = (region: string) => {
    if(region === 'alola') return 7;
    if(region === 'galar' || region === 'hisui') return 8;
    if(region === 'paldea') return 9;
    return 0;
}

const getRegionVariants = (specie: any, region: string): any[] => {
    return specie.varieties.filter((variety) => variety.pokemon.name.includes(`-${region}`));
}

const hasOtherRegionVariants = (specie: any): boolean => {
    return specie.varieties.some((variety) => regionTypes.some((region) => variety.pokemon.name.includes(`-${region}`)));
}

const getIdFromUrl = (url: string): number => {
    try {
        return Number(url.split('/').reverse()[1]);
    } catch (e) {
        throw new Error(`No se pudo obtener el id del pokemon desde la url [${url}]`);
    }
}
