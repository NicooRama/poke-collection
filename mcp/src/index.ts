import { config } from './config.js';
import { logger } from './logger.js';
import { startHttpTransport } from './transports/http.js';
import { startStdioTransport } from './transports/stdio.js';

const main = async (): Promise<void> => {
    if (config.transport === 'stdio') {
        await startStdioTransport();
        return;
    }
    await startHttpTransport();
};

main().catch((error) => {
    logger.error('fatal error starting MCP server', { error: String(error) });
    process.exit(1);
});
