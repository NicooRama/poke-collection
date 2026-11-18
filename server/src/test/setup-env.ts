import * as process from "process";

/* Antes de que config.ts lea el .env (dotenv no pisa lo que ya está definido):
   los tests no usan la base ni el Auth0 reales. */
process.env.NODE_ENV = 'test';
process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/poke-collection-test';
process.env.AUTH0_DOMAIN = 'test.auth0.local';
process.env.AUTH0_AUDIENCE = 'https://test.auth0.local/api';
process.env.API_KEY = 'test-api-key';
process.env.REDIS_CACHE_ENABLED = 'false';
