import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { config } from '../config.js';
import { logger } from '../logger.js';
import { PokeCollectionService } from './poke.service.js';
import {
    Pokeball,
    Pokemon,
    PokemonPokeballs,
    PokemonPokeballsResponse,
    PokemonVariant,
} from './types.js';

const variantSchema = z
    .enum(['normal', 'shiny'])
    .default('normal')
    .describe('Variante del pokémon: "normal" o "shiny". Default: normal.');

const jsonResult = (payload: unknown) => ({
    content: [{ type: 'text' as const, text: JSON.stringify(payload) }],
});

const errorResult = (message: string) => ({
    content: [{ type: 'text' as const, text: message }],
    isError: true,
});

const normalize = (value: string) => value.toLowerCase().trim();

const headerValue = (headers: Record<string, string | string[] | undefined>, name: string): string | undefined => {
    const raw = headers[name] ?? headers[name.toLowerCase()];
    return Array.isArray(raw) ? raw[0] : raw;
};

/**
 * Api key del usuario que hace la consulta.
 *
 * En transporte HTTP el server es compartido, asi que la identidad tiene que
 * viajar por request: la sacamos de los headers del request MCP (`x-api-key` o
 * `Authorization: Bearer`). En stdio no hay headers y el proceso es de un solo
 * usuario, asi que cae al valor de entorno.
 */
const resolveApiKey = (extra: { requestInfo?: { headers: Record<string, string | string[] | undefined> } }): string | undefined => {
    const headers = extra.requestInfo?.headers;
    if (headers) {
        const fromApiKey = headerValue(headers, 'x-api-key');
        if (fromApiKey) {
            return fromApiKey;
        }
        const authorization = headerValue(headers, 'authorization');
        if (authorization?.toLowerCase().startsWith('bearer ')) {
            return authorization.slice(7).trim();
        }
    }
    return config.api.apiKey;
};

const MISSING_API_KEY =
    'No hay api key configurada para identificar al usuario. Generá una en Poke Collection ' +
    '(POST /api/api-keys) y mandala en el header `x-api-key` al conectarte a este MCP, ' +
    'o seteá POKE_COLLECTION_API_KEY si lo corrés por stdio.';

/**
 * Enriquece los matches de `pokemon-pokeballs` con los datos del pokémon
 * (nombre, número, imagen según variante) y resuelve las keys de pokébolas
 * contra el catálogo.
 */
const buildPokemonPokeballsResponse = (
    matches: PokemonPokeballs[],
    variant: PokemonVariant,
    pokemons: Pokemon[],
    pokeballCatalog: Pokeball[],
): PokemonPokeballsResponse[] => {
    if (!matches.length) {
        return [];
    }
    const pokeballByKey = new Map(pokeballCatalog.map((p) => [p.key, p]));
    const pokemonsById = new Map(pokemons.map((p) => [p.id, p]));

    const result: PokemonPokeballsResponse[] = [];
    for (const match of matches) {
        const pokemon = pokemonsById.get(match.pokemonId);
        if (!pokemon) {
            continue;
        }
        result.push({
            name: pokemon.name,
            number: pokemon.number,
            gender: match.gender ?? null,
            region: match.region ?? null,
            variant: match.variant,
            form: match.formName || '',
            image: (variant === 'shiny' ? pokemon.image?.shiny : pokemon.image?.normal) || '',
            pokeballs: match.pokeballKeys
                .map((key) => pokeballByKey.get(key))
                .filter((p): p is Pokeball => Boolean(p)),
        });
    }
    return result;
};

export const registerPokeCollectionTools = (server: McpServer, service: PokeCollectionService): void => {
    server.registerTool(
        'search_best_pokeball_for_pokemon',
        {
            title: 'Mejores pokébolas para un pokémon',
            description: [
                'DEFAULT para queries de pokébolas de UN pokemon concreto.',
                'Usalo SIEMPRE que el usuario pida pokébolas de un solo Pokémon (o forma) sin mencionar línea evolutiva, familia, cadena, evoluciones o pre-evoluciones.',
                'Ejemplos: "qué pokébola me conviene para charmander", "pokébolas para pikachu shiny", "con qué atrapo a mewtwo".',
                'Hace match case-insensitive por substring sobre formName y filtra por variante (normal | shiny).',
                'Si no hay coincidencias devuelve lista vacía (NO reintentar con variantes del nombre — usar list_pokemon_forms para descubrir nombres válidos).',
            ].join('\n'),
            inputSchema: {
                pokemon_form_name: z
                    .string()
                    .describe('Nombre (o parte del nombre) de la forma del pokémon. Ej: "charmander", "pikachu-gmax".'),
                variant: variantSchema,
            },
            annotations: { readOnlyHint: true, openWorldHint: false },
        },
        async ({ pokemon_form_name, variant }) => {
            logger.info('[tool:search_best_pokeball_for_pokemon]', { pokemon_form_name, variant });
            const [pokeballsForPokemon, pokeballCatalog, pokemons] = await Promise.all([
                service.listPokemonPokeballs(),
                service.listPokeballs(),
                service.listPokemons(),
            ]);
            const normalized = normalize(pokemon_form_name);
            const matches = pokeballsForPokemon.filter(
                (x) => x.variant === variant && x.formName && normalize(x.formName).includes(normalized),
            );
            const result = buildPokemonPokeballsResponse(matches, variant, pokemons, pokeballCatalog);
            logger.info('[tool:search_best_pokeball_for_pokemon] done', { matches: result.length });
            return jsonResult(result);
        },
    );

    server.registerTool(
        'list_pokemon_forms',
        {
            title: 'Listar formas de pokémon',
            description: [
                'Lista todas las formas de pokemon disponibles (formName + pokemonName).',
                'Usalo ANTES de search_best_pokeball_for_pokemon si dudas del formName exacto a usar.',
            ].join('\n'),
            annotations: { readOnlyHint: true, openWorldHint: false },
        },
        async () => {
            logger.info('[tool:list_pokemon_forms]');
            const result = await service.listPokemonForms();
            logger.info('[tool:list_pokemon_forms] done', { forms: result.length });
            return jsonResult(result);
        },
    );

    server.registerTool(
        'search_pokemon',
        {
            title: 'Buscar información de un pokémon',
            description: [
                'Busca información de Pokémon por nombre (match case-insensitive por substring sobre `name`).',
                'Devuelve los registros `Pokemon` con datos como id, número, generación, región, género, formas, evolutionChainId, isMega, isGigantamax, imágenes (normal y shiny) y pokedexNumbers.',
                'Usalo cuando el usuario pregunte por información general de un Pokémon (generación, región, número de pokédex, formas disponibles, mega, gigantamax, etc.).',
                'FALLBACK: usalo también para CUALQUIER pregunta general sobre un Pokémon que no encaje con las otras tools (pokébolas, líneas evolutivas). Ejemplos: "contame de Mewtwo", "¿de qué generación es Lugia?", "¿Pikachu tiene forma shiny?", "¿en qué región aparece Garchomp?", "¿cuál es el número de pokédex de Charizard?".',
                'Si no hay coincidencias devuelve lista vacía: NO reintentar con variantes del nombre.',
            ].join('\n'),
            inputSchema: {
                name: z.string().describe('Nombre (o parte del nombre) del pokémon.'),
            },
            annotations: { readOnlyHint: true, openWorldHint: false },
        },
        async ({ name }) => {
            logger.info('[tool:search_pokemon]', { name });
            const pokemons = await service.listPokemons();
            const normalized = normalize(name);
            const result = pokemons.filter((p) => normalize(p.name).includes(normalized));
            logger.info('[tool:search_pokemon] done', { matches: result.length });
            return jsonResult(result);
        },
    );

    server.registerTool(
        'search_pokemon_evolutions',
        {
            title: 'Buscar la línea evolutiva de un pokémon',
            description: [
                'Busca la cadena de evolución de un Pokémon por nombre (match case-insensitive por substring sobre `name`).',
                'Devuelve los registros `Pokemon` de toda la cadena, con datos como id, número, generación, región, género, formas, evolutionChainId, isMega, isGigantamax, imágenes (normal y shiny) y pokedexNumbers.',
                'Usalo SOLO cuando el usuario pregunte por la línea evolutiva en sí (en qué evoluciona X, de qué proviene X) — NO uses esta tool si la pregunta es sobre POKÉBOLAS de una línea evolutiva, para eso existe search_best_pokeballs_for_evolution_line.',
                'Si no hay coincidencias devuelve lista vacía: NO reintentar con variantes del nombre.',
            ].join('\n'),
            inputSchema: {
                name: z.string().describe('Nombre (o parte del nombre) de cualquier pokémon de la línea evolutiva.'),
            },
            annotations: { readOnlyHint: true, openWorldHint: false },
        },
        async ({ name }) => {
            logger.info('[tool:search_pokemon_evolutions]', { name });
            const pokemons = await service.listPokemons();
            const normalized = normalize(name);
            const pokemon = pokemons.find((p) => normalize(p.name).includes(normalized));
            if (!pokemon) {
                logger.info('[tool:search_pokemon_evolutions] no match', { name });
                return jsonResult([]);
            }
            const result = pokemons.filter((p) => p.evolutionChainId === pokemon.evolutionChainId);
            logger.info('[tool:search_pokemon_evolutions] done', {
                anchor: pokemon.name,
                evolutionChainId: pokemon.evolutionChainId,
                members: result.length,
            });
            return jsonResult(result);
        },
    );

    server.registerTool(
        'search_best_pokeballs_for_evolution_line',
        {
            title: 'Mejores pokébolas para una línea evolutiva',
            description: [
                'SOLO para queries que mencionan EXPLÍCITAMENTE la línea evolutiva.',
                'Devuelve las mejores pokébolas para CADA Pokémon de la línea evolutiva del Pokémon nombrado, ordenadas por número de Pokédex.',
                '',
                'Usalo ÚNICAMENTE si el usuario menciona explícitamente una de estas palabras (o sinónimo claro): "línea evolutiva", "familia", "cadena evolutiva", "evoluciones", "pre-evoluciones".',
                'Ejemplos VÁLIDOS: "pokebolas para la linea evolutiva de vulpix", "pokebolas para la familia de pikachu", "qué pokebolas necesito para la cadena evolutiva de charmander".',
                'Ejemplos INVÁLIDOS (usar search_best_pokeball_for_pokemon en su lugar): "pokebola para charmander", "qué bola me conviene para pikachu shiny", "cómo atrapo a mewtwo".',
                '',
                'Si el usuario NO mencionó línea/familia/cadena/evoluciones, NO uses esta tool — usá search_best_pokeball_for_pokemon.',
            ].join('\n'),
            inputSchema: {
                name: z.string().describe('Nombre (o parte del nombre) de cualquier pokémon de la línea evolutiva.'),
                variant: variantSchema,
            },
            annotations: { readOnlyHint: true, openWorldHint: false },
        },
        async ({ name, variant }) => {
            logger.info('[tool:search_best_pokeballs_for_evolution_line]', { name, variant });
            const [allPokemons, pokemonPokeballs, pokeballCatalog] = await Promise.all([
                service.listPokemons(),
                service.listPokemonPokeballs(),
                service.listPokeballs(),
            ]);
            const normalized = normalize(name);
            const found = allPokemons.find((p) => normalize(p.name).includes(normalized));
            if (!found) {
                logger.info('[tool:search_best_pokeballs_for_evolution_line] no match', { name });
                return jsonResult([]);
            }
            const pokemonsInLine = allPokemons
                .filter((p) => p.evolutionChainId === found.evolutionChainId)
                .sort((a, b) => a.number - b.number);

            const matches: PokemonPokeballs[] = [];
            for (const pokemon of pokemonsInLine) {
                for (const form of pokemon.forms) {
                    const pokeball = pokemonPokeballs.find(
                        (pp) => pp.formName === form.name && pp.variant === variant,
                    );
                    if (pokeball) {
                        matches.push(pokeball);
                    }
                }
            }
            const result = buildPokemonPokeballsResponse(matches, variant, allPokemons, pokeballCatalog);
            logger.info('[tool:search_best_pokeballs_for_evolution_line] done', { matches: result.length });
            return jsonResult(result);
        },
    );

    server.registerTool(
        'list_user_collections',
        {
            title: 'Listar las colecciones del usuario',
            description: [
                'Lista las colecciones del usuario autenticado. Devuelve solo `_id` y `name`.',
                'Usalo SIEMPRE antes de search_pokemon_in_collection para resolver el `collection_id`:',
                'el usuario habla del nombre de la colección ("mi living dex", "la de shinies") y esta tool traduce ese nombre al id.',
                'Si el usuario no aclara de qué colección habla y hay más de una, preguntale cuál antes de seguir.',
                'Requiere api key: identifica al usuario. Si devuelve error de autenticación, avisale al usuario que configure su api key.',
            ].join('\n'),
            annotations: { readOnlyHint: true, openWorldHint: false },
        },
        async (extra) => {
            const apiKey = resolveApiKey(extra);
            if (!apiKey) {
                return errorResult(MISSING_API_KEY);
            }
            logger.info('[tool:list_user_collections]');
            const result = await service.listUserCollections(apiKey);
            logger.info('[tool:list_user_collections] done', { collections: result.length });
            return jsonResult(result.map((c) => ({ _id: c._id, name: c.name })));
        },
    );

    server.registerTool(
        'search_pokemon_in_collection',
        {
            title: 'Buscar un pokémon dentro de una colección',
            description: [
                'Dado el id de una colección y un nombre de pokémon, devuelve ese pokémon y TODA su línea evolutiva,',
                'cada uno con su estado dentro de la colección en el campo `collected` (null = no lo tiene todavía).',
                'Usalo cuando el usuario pregunte por el estado de un pokémon en SU colección:',
                '"¿tengo a charmander?", "¿me falta algo de la familia de eevee en mi living dex?", "¿cuántos gyarados tengo?".',
                '',
                'VARIANTES: `collection.variants` lista las únicas variantes que esta colección trackea (ej: shadow, purified).',
                'En cada pokémon, `collected.variants` solo trae las que ya tienen estado guardado.',
                'Entonces: una variante declarada en `collection.variants` que NO aparece en `collected.variants` está pendiente,',
                'y una variante que no está declarada NO aplica a esta colección — no la menciones ni la des por faltante.',
                'El `collection_id` sale de list_user_collections — NO lo inventes ni se lo pidas al usuario, resolvelo con esa tool.',
                'Match del nombre case-insensitive por substring. Si no hay coincidencias devuelve `pokemons: []`: NO reintentar con variantes del nombre.',
                'Requiere api key: solo puede leer colecciones del usuario dueño de la key.',
            ].join('\n'),
            inputSchema: {
                collection_id: z
                    .string()
                    .describe('_id de la colección, obtenido con list_user_collections.'),
                pokemon_name: z
                    .string()
                    .describe('Nombre (o parte del nombre) del pokémon a buscar dentro de la colección.'),
            },
            annotations: { readOnlyHint: true, openWorldHint: false },
        },
        async ({ collection_id, pokemon_name }, extra) => {
            const apiKey = resolveApiKey(extra);
            if (!apiKey) {
                return errorResult(MISSING_API_KEY);
            }
            logger.info('[tool:search_pokemon_in_collection]', { collection_id, pokemon_name });
            const result = await service.evolutionLineInCollection(apiKey, collection_id, pokemon_name);
            logger.info('[tool:search_pokemon_in_collection] done', {
                evolutionChainId: result.evolutionChainId,
                members: result.pokemons.length,
            });
            return jsonResult(result);
        },
    );
};
