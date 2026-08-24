import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { config } from '../config.js';
import { logger } from '../logger.js';
import { createMcpServer } from '../server.js';

export const startStdioTransport = async (): Promise<void> => {
    const server = createMcpServer();
    const transport = new StdioServerTransport();
    await server.connect(transport);
    logger.info('MCP server connected', { transport: 'stdio', api: config.api.url });
};
