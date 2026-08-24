import { config as loadEnv } from 'dotenv';

// quiet: dotenv v17 imprime un banner en stdout y en transporte stdio eso
// corrompe el stream JSON-RPC.
loadEnv({ quiet: true });

export type McpTransport = 'http' | 'stdio';

const toNumber = (value: string | undefined, fallback: number): number => {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export const config = {
    transport: (process.env.MCP_TRANSPORT === 'stdio' ? 'stdio' : 'http') as McpTransport,
    port: toNumber(process.env.MCP_PORT, 8081),
    path: process.env.MCP_PATH || '/mcp',
    api: {
        // Base url del backend de poke-collection, incluyendo el base path (sin /api)
        url: (process.env.POKE_COLLECTION_API_URL || 'http://localhost:5050/poke-collection').replace(/\/+$/, ''),
        apiKey: process.env.POKE_COLLECTION_API_KEY,
        timeout: toNumber(process.env.POKE_COLLECTION_API_TIMEOUT, 15000),
    },
    // TTL del cache in-memory de los datasets (son catálogos casi estáticos)
    cacheTtl: toNumber(process.env.MCP_CACHE_TTL, 300),
};
