import { getPokemon, getSpecie, findPokemonById, getVersionGroupOrder } from './api/pokemonApi.service';

/**
 * Todo lo que la PokeAPI sabe de un pokémon, en una sola respuesta.
 *
 * ─── Por qué existe ──────────────────────────────────────────────────────────
 * El dataset que usa el resto de la app (`getAllPokemonData`) está recortado a
 * lo que necesitan las grillas: id, nombre, imagen, generación, formas. Para una
 * pantalla de detalle eso no alcanza — faltan tipos, stats, habilidades,
 * movimientos, grupos huevo, ratio de captura.
 *
 * No re-consulta nada crudo: `getPokemon` y `getSpecie` ya están cacheadas en
 * redis por el servicio de la API, así que esto es armado, no tráfico.
 *
 * ─── Sobre los idiomas ───────────────────────────────────────────────────────
 * La PokeAPI trae los textos en muchos idiomas. Se prefiere castellano y se cae
 * a inglés: la app está en castellano, pero no todas las entradas están
 * traducidas y un campo vacío es peor que uno en inglés.
 */

const idFromUrl = (url?: string): number | null =>
    url ? Number(url.split('/').filter(Boolean).pop()) : null;

/** El nombre traducido de un recurso con `names[]`, con inglés de respaldo. */
const localizedName = (entries: any[] = [], fallback = ''): string => {
    const es = entries.find((entry: any) => entry.language?.name === 'es');
    const en = entries.find((entry: any) => entry.language?.name === 'en');
    return es?.name || en?.name || fallback;
};

const localizedGenus = (specie: any): string => {
    const entries = specie.genera || [];
    const es = entries.find((entry: any) => entry.language?.name === 'es');
    const en = entries.find((entry: any) => entry.language?.name === 'en');
    return es?.genus || en?.genus || '';
};

/*
 * Los textos de la pokédex vienen con saltos de línea y form feeds metidos a
 * mano para el ancho de la pantalla original de Game Boy. Sin limpiarlos, el
 * párrafo sale cortado en la mitad de una palabra.
 */
const cleanFlavorText = (text = ''): string => text.replace(/[\n\f\r\u000c]/g, ' ').replace(/\s+/g, ' ').trim();

const localizedFlavorText = (specie: any): string => {
    const entries = specie.flavor_text_entries || [];
    const es = entries.filter((entry: any) => entry.language?.name === 'es');
    const en = entries.filter((entry: any) => entry.language?.name === 'en');
    /* El último es el de la generación más reciente. */
    const chosen = es.length ? es[es.length - 1] : en[en.length - 1];
    return cleanFlavorText(chosen?.flavor_text);
};

/**
 * Los movimientos, uno por movimiento y no uno por versión del juego.
 *
 * `version_group_details` repite el mismo movimiento una vez por cada juego en
 * el que se aprende: Pikachu tiene ~100 movimientos y más de 600 entradas. Se
 * devuelve una sola fila, la del juego MÁS NUEVO en el que se aprende.
 *
 * "El más nuevo" sale de `versionOrder` y no de la posición en el array: la
 * PokeAPI no los ordena por fecha (el último puede ser `blue-japan`, de 1996).
 */
const parseMoves = (pokemon: any, versionOrder: Record<string, number>) =>
    (pokemon.moves || []).map((entry: any) => {
        const details = entry.version_group_details || [];
        const rank = (detail: any) => versionOrder[detail?.version_group?.name] ?? -1;
        const latest = details.reduce((best: any, detail: any) => (rank(detail) > rank(best) ? detail : best), details[0]);
        return {
            name: entry.move?.name,
            method: latest?.move_learn_method?.name || null,
            level: latest?.level_learned_at ?? null,
            versionGroup: latest?.version_group?.name || null,
        };
    });

const parseSprites = (pokemon: any) => {
    const sprites = pokemon.sprites || {};
    const other = sprites.other || {};
    return {
        front: sprites.front_default || null,
        frontShiny: sprites.front_shiny || null,
        frontFemale: sprites.front_female || null,
        back: sprites.back_default || null,
        backShiny: sprites.back_shiny || null,
        officialArtwork: other['official-artwork']?.front_default || null,
        officialArtworkShiny: other['official-artwork']?.front_shiny || null,
        home: other.home?.front_default || null,
        homeShiny: other.home?.front_shiny || null,
        showdown: other.showdown?.front_default || null,
    };
};

export const getOverview = async (idOrName: string | number) => {
    const [pokemon, versionOrder] = await Promise.all([getPokemon(idOrName), getVersionGroupOrder()]);
    const specieId = idFromUrl(pokemon.species?.url);
    const specie = specieId ? await getSpecie(specieId) : null;

    /* El dataset propio es el que sabe qué imagen usa la app y en qué región
       cae: el detalle tiene que mostrar lo mismo que la grilla de la que se
       entró, no una imagen distinta de la PokeAPI. */
    const known = await findPokemonById(pokemon.id);

    return {
        id: pokemon.id,
        name: pokemon.name,
        order: pokemon.order,
        /* Decímetros y hectogramos, que es como los guarda la PokeAPI. */
        height: pokemon.height,
        weight: pokemon.weight,
        baseExperience: pokemon.base_experience,
        isDefault: pokemon.is_default,
        types: (pokemon.types || []).map((entry: any) => entry.type?.name).filter(Boolean),
        abilities: (pokemon.abilities || []).map((entry: any) => ({
            name: entry.ability?.name,
            isHidden: entry.is_hidden,
            slot: entry.slot,
        })),
        stats: (pokemon.stats || []).map((entry: any) => ({
            name: entry.stat?.name,
            base: entry.base_stat,
            effort: entry.effort,
        })),
        heldItems: (pokemon.held_items || []).map((entry: any) => entry.item?.name).filter(Boolean),
        moves: parseMoves(pokemon, versionOrder),
        sprites: parseSprites(pokemon),
        cry: pokemon.cries?.latest || null,
        image: known?.image || {
            normal: parseSprites(pokemon).officialArtwork,
            shiny: parseSprites(pokemon).officialArtworkShiny,
        },
        region: known?.region || null,
        forms: known?.forms || [],
        hasFemaleVariant: known?.hasFemaleVariant ?? !!pokemon.sprites?.front_female,
        species: specie && {
            id: specie.id,
            name: specie.name,
            displayName: localizedName(specie.names, specie.name),
            genus: localizedGenus(specie),
            flavorText: localizedFlavorText(specie),
            generation: idFromUrl(specie.generation?.url),
            habitat: specie.habitat?.name || null,
            color: specie.color?.name || null,
            shape: specie.shape?.name || null,
            growthRate: specie.growth_rate?.name || null,
            captureRate: specie.capture_rate,
            baseHappiness: specie.base_happiness,
            hatchCounter: specie.hatch_counter,
            eggGroups: (specie.egg_groups || []).map((group: any) => group.name),
            /* -1 es "sin género"; el resto son octavos de probabilidad de hembra. */
            genderRate: specie.gender_rate,
            hasGenderDifferences: specie.has_gender_differences,
            formsSwitchable: specie.forms_switchable,
            isBaby: specie.is_baby,
            isLegendary: specie.is_legendary,
            isMythical: specie.is_mythical,
            evolutionChainId: idFromUrl(specie.evolution_chain?.url),
            evolvesFrom: specie.evolves_from_species?.name || null,
            varieties: (specie.varieties || []).map((variety: any) => ({
                name: variety.pokemon?.name,
                id: idFromUrl(variety.pokemon?.url),
                isDefault: variety.is_default,
            })),
            pokedexNumbers: (specie.pokedex_numbers || []).map((entry: any) => ({
                entryNumber: entry.entry_number,
                pokedex: entry.pokedex?.name,
            })),
        },
    };
};

export const PokemonOverviewService = {
    getOverview,
};
