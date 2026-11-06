import {readFileSync} from "fs";
import {resolve} from "path";
import {parse} from "dotenv";

/**
 * La base contra la que corren los scripts de migración: la de prod
 * (`server/.env.production`) o, con `--local`, la del `.env` del server.
 */
export const scriptMongoUri = (): string => {
    const file = process.argv.includes('--local') ? '.env' : '.env.production';
    const uri = parse(readFileSync(resolve(__dirname, "../..", file))).MONGO_URI;
    if (!uri) {
        throw new Error(`No hay MONGO_URI en server/${file}`);
    }
    return uri;
};
