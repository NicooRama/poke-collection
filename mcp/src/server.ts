import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { PokeCollectionService } from './poke/poke.service.js';
import { registerPokeCollectionTools } from './poke/poke.tools.js';

/**
 * El service (y su cache in-memory) se comparte entre todas las instancias de
 * McpServer: en modo HTTP stateless creamos un server por request, y no
 * queremos perder el cache de los catálogos en cada llamada.
 */
const service = new PokeCollectionService();

export const createMcpServer = (): McpServer => {
    const server = new McpServer(
        {
            name: 'poke-collection-mcp',
            version: '1.0.0',
        },
        {
            instructions: [
                'Servidor MCP de Poke Collection. Expone consultas sobre el catálogo de Pokémon:',
                'mejores pokébolas por pokémon o por línea evolutiva, formas disponibles, info general y cadenas evolutivas;',
                'el estado de los pokémon en las colecciones del usuario, y los 100% (hundos) de su colección de Pokémon GO,',
                'que también puede marcar como conseguidos o en camino (update_go_hundo_status es la única tool que escribe).',
                'Todas las búsquedas por nombre son case-insensitive y por substring; si una tool devuelve una lista vacía,',
                'no reintentes con variantes del nombre: usá list_pokemon_forms para descubrir los nombres válidos.',
            ].join(' '),
        },
    );

    registerPokeCollectionTools(server, service);

    return server;
};

export const pokeCollectionService = service;
