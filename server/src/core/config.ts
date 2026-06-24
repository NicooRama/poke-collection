import {config as dotEnvConfig} from "dotenv";

dotEnvConfig();

export const config = {
    port: process.env.PORT || 5050,
    mongoUri: process.env.MONGO_URI,
    apiKey: process.env.API_KEY,
    jwtSecret: process.env.JWT_SECRET,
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
