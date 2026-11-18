import {config as dotEnvConfig} from "dotenv";

dotEnvConfig();

export const config = {
    port: process.env.PORT || 5050,
    mongoUri: process.env.MONGO_URI,
    apiKey: process.env.API_KEY,
    /** Orígenes de otros dominios que pueden llamar a la API (separados por coma). El cliente propio no lo necesita. */
    corsOrigins: (process.env.CORS_ORIGINS || '').split(',').map(origin => origin.trim()).filter(Boolean),
    /** El mismo tenant/API que usa el cliente (VITE_AUTH0_*). */
    auth0: {
        domain: process.env.AUTH0_DOMAIN,
        clientId: process.env.AUTH0_CLIENT_ID,
        audience: process.env.AUTH0_AUDIENCE,
        customKey: process.env.AUTH0_CUSTOM_KEY,
    },
    chromePath: process.env.CHROME_PATH,
    storageApi: {
        url: process.env.STORAGE_API_URL,
        apiKey: process.env.STORAGE_API_KEY,
    },
    redis: {
        host: process.env.REDIS_HOST || 'localhost',
        port: Number(process.env.REDIS_PORT) || 6379,
        cacheEnabled: process.env.REDIS_CACHE_ENABLED === 'true'
    }
};
