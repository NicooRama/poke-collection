import {config as dotEnvConfig} from "dotenv";

dotEnvConfig();

export const config = {
    port: process.env.PORT,
    mongoUri: process.env.MONGO_URI,
    apiKey: process.env.API_KEY,
};
