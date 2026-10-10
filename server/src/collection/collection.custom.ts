/**
 * Colecciones personalizadas: el usuario elige a mano qué pokémon entran
 * (p. ej. sólo Krabby, Goldeen y Seaking) y la colección guarda sus ids en
 * `pokemonIds`.
 *
 * Elegir una especie (su id por defecto, que coincide con el `specieId`) trae
 * con ella sus otras formas —mega, gigamax, regionales—, igual que una colección
 * por generación las muestra juntas. Elegir una forma puntual (ids 10000+) trae
 * sólo esa forma.
 *
 * Va primero que la generación y la pokédex en todos los lugares que deciden qué
 * abarca una colección: la colección se guarda con `generation: 9` para que el
 * resto del flujo (URLs, recortes por generación) siga funcionando igual.
 */
export const isCustomCollection = (collection: any): boolean =>
    Array.isArray(collection?.pokemonIds) && collection.pokemonIds.length > 0;

export const buildCustomMatcher = (pokemonIds: number[]) => {
    const ids = new Set(pokemonIds.map(Number));
    return (pokemon: { id: number; specieId?: number }) =>
        ids.has(Number(pokemon.id)) || ids.has(Number(pokemon.specieId));
};

/** Recorta la lista a los pokémon elegidos si la colección es personalizada; si no, la deja igual. */
export const filterByCustomSelection = <T extends { id: number; specieId?: number }>(pokemons: T[], collection: any): T[] => {
    if (!isCustomCollection(collection)) return pokemons;
    return pokemons.filter(buildCustomMatcher(collection.pokemonIds));
};
