import {GoPokemon} from './goCollection.interface';

const chainOf = (pokemon: GoPokemon) => pokemon.familyId ? `f${pokemon.familyId}` : `d${pokemon.dexNr}`;

/** Una cadena evolutiva, con cada línea seguida: Vulpix, Ninetales, Vulpix de Alola, Ninetales de Alola. */
const sortChain = (chain: GoPokemon[]): GoPokemon[] => {
    const byKey = new Map(chain.map(pokemon => [pokemon.key, pokemon]));
    const evolutionsOf = (pokemon: GoPokemon) => (pokemon.evolvesTo || [])
        .map(key => byKey.get(key))
        .filter((evolved): evolved is GoPokemon => !!evolved)
        .sort((a, b) => a.order - b.order);

    const evolved = new Set(chain.flatMap(evolutionsOf));
    const evolvedDex = new Set([...evolved].map(pokemon => pokemon.dexNr));
    const withoutPreEvolution = chain.filter(pokemon => !evolved.has(pokemon));
    const roots = withoutPreEvolution.filter(pokemon => !evolvedDex.has(pokemon.dexNr));

    /* Formas de una etapa evolucionada que nadie declara como evolución (Raichu
       de Alola, Darmanitan Zen): van pegadas a la misma especie de su región o,
       si no hay, a la primera. */
    const looseByHost = new Map<GoPokemon, GoPokemon[]>();
    withoutPreEvolution.filter(pokemon => evolvedDex.has(pokemon.dexNr)).forEach(pokemon => {
        const sameSpecies = [...evolved].filter(item => item.dexNr === pokemon.dexNr).sort((a, b) => a.order - b.order);
        const host = sameSpecies.find(item => item.region === pokemon.region) || sameSpecies[0];
        looseByHost.set(host, [...(looseByHost.get(host) || []), pokemon]);
    });

    /* Un `Set` conserva el orden de llegada y no repite: Mothim sale de los tres Burmy. */
    const result = new Set<GoPokemon>();
    const visit = (pokemon: GoPokemon) => {
        if (result.has(pokemon)) return;
        result.add(pokemon);
        (looseByHost.get(pokemon) || []).forEach(visit);
        evolutionsOf(pokemon).forEach(visit);
    };
    roots.forEach(visit);
    /* Por si los datos trajeran un ciclo: que nadie desaparezca de la grilla. */
    chain.forEach(visit);
    return [...result];
};

/**
 * Ordena por familia evolutiva en vez de por pokédex: Pichu, Pikachu, Raichu.
 * Cada familia va donde está su número de pokédex más bajo. Espera la lista en
 * el orden del catálogo (`order`).
 */
export const sortByFamily = (pokemons: GoPokemon[]): GoPokemon[] => {
    const chains = new Map<string, GoPokemon[]>();
    pokemons.forEach(pokemon => {
        const chain = chainOf(pokemon);
        if (!chains.has(chain)) chains.set(chain, []);
        chains.get(chain)!.push(pokemon);
    });
    return [...chains.values()].flatMap(sortChain);
};
