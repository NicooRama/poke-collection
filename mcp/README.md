# poke-collection-mcp

Servidor [MCP](https://modelcontextprotocol.io) que expone las consultas de Poke Collection como tools.
Es la abstracción de las tools que hoy viven hardcodeadas en `consus-ai` (`src/poke_collection/tools.py`):
cualquier cliente MCP (consus-ai, Claude Desktop, Claude Code, el Inspector) puede consumirlas.

Por ahora **no tiene autenticación**: todas las tools son de solo lectura y pegan a endpoints públicos
de la API de poke-collection.

## Tools

| Tool | Args | Devuelve |
| --- | --- | --- |
| `search_best_pokeball_for_pokemon` | `pokemon_form_name`, `variant` (`normal`\|`shiny`) | Mejores pokébolas de un pokémon/forma |
| `list_pokemon_forms` | — | Todas las formas (`name` + `pokemonName`) |
| `search_pokemon` | `name` | Registros `Pokemon` que matchean |
| `search_pokemon_evolutions` | `name` | Toda la cadena evolutiva del pokémon |
| `search_best_pokeballs_for_evolution_line` | `name`, `variant` | Mejores pokébolas de cada pokémon de la línea, ordenadas por número de pokédex |

Todas devuelven el resultado como JSON en el `content[0].text` del tool result, y lista vacía cuando no hay match.

## Arquitectura

```
cliente MCP ──HTTP(streamable)──> poke-collection-mcp ──REST──> poke-collection API ──> Mongo
```

- `src/poke/poke.tools.ts` — definición de las tools (descripciones y lógica de matching portadas de consus-ai).
- `src/poke/poke.service.ts` — acceso a los 4 endpoints de la API.
- `src/poke/api.client.ts` — fetch + cache in-memory con TTL (los catálogos son casi estáticos y se piden completos).
- `src/transports/` — HTTP (stateless) y stdio.

## Uso local

```bash
cp .env.example .env     # apuntá POKE_COLLECTION_API_URL al backend
npm install
npm run start-dev        # watch con tsx
# o
npm run build && npm start
```

Desde la raíz del repo:

```bash
npm run mcp:install
npm run mcp:build
npm run mcp:start        # transporte http
npm run mcp:start:stdio  # transporte stdio
npm run mcp:dev          # watch
```

Health check: `GET http://localhost:8081/health`
Endpoint MCP: `POST http://localhost:8081/mcp`

Para probar las tools a mano:

```bash
npx -y @modelcontextprotocol/inspector
```

Para registrarlo en un cliente MCP local (Claude Desktop / Claude Code) vía stdio:

```json
{
  "mcpServers": {
    "poke-collection": {
      "command": "node",
      "args": ["f:/Proyectos/poke-collection/mcp/dist/index.js"],
      "env": {
        "MCP_TRANSPORT": "stdio",
        "POKE_COLLECTION_API_URL": "http://localhost:8080/poke-collection"
      }
    }
  }
}
```

## Deploy

El `docker-compose.yml` de la raíz levanta el servicio `mcp` junto con `app` y `redis`, usando el
stage `mcp` del `Dockerfile`. Dentro de la red de compose apunta a `http://app:8080/poke-collection`
y publica el puerto `9631` en el host.

```bash
npm run deploy:docker
```

## Consumir el MCP desde consus-ai

Reemplazar el `PokeCollectionToolkit` por un cliente MCP apuntando al endpoint streamable HTTP:

```python
from langchain_mcp_adapters.client import MultiServerMCPClient

client = MultiServerMCPClient({
    "poke_collection": {
        "transport": "streamable_http",
        "url": "http://localhost:9631/mcp",
    }
})
tools = await client.get_tools()
```

`final_response` **no** se migró: es un artefacto de la UI del agente (emite `SemanticEvent`), no una
consulta al dominio, así que sigue viviendo en consus-ai.

## Configuración

Ver [.env.example](.env.example).

| Variable | Default | Descripción |
| --- | --- | --- |
| `MCP_TRANSPORT` | `http` | `http` o `stdio` |
| `MCP_PORT` | `8081` | Puerto del transporte HTTP |
| `MCP_PATH` | `/mcp` | Path del endpoint MCP |
| `MCP_CACHE_TTL` | `300` | TTL en segundos del cache de catálogos |
| `POKE_COLLECTION_API_URL` | `http://localhost:5050/poke-collection` | Base url del backend, sin `/api` |
| `POKE_COLLECTION_API_KEY` | — | Opcional, se manda como `x-api-key` |
| `POKE_COLLECTION_API_TIMEOUT` | `15000` | Timeout en ms |
