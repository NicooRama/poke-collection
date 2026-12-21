# poke-collection-mcp

Servidor [MCP](https://modelcontextprotocol.io) que expone las consultas de Poke Collection como tools.
Es la abstracción de las tools que hoy viven hardcodeadas en `consus-ai` (`src/poke_collection/tools.py`):
cualquier cliente MCP (consus-ai, Claude Desktop, Claude Code, el Inspector) puede consumirlas.

Todas las tools son de solo lectura. Las de catálogo pegan a endpoints públicos y no necesitan
autenticación; las de colecciones identifican al usuario con una api key (ver [Autenticación](#autenticación-api-key)).

## Tools

| Tool | Args | Devuelve | Auth |
| --- | --- | --- | --- |
| `search_best_pokeball_for_pokemon` | `pokemon_form_name`, `variant` | Mejores pokébolas de un pokémon/forma | — |
| `list_pokemon_forms` | — | Todas las formas (`name` + `pokemonName`) | — |
| `search_pokemon` | `name` | Registros `Pokemon` que matchean | — |
| `search_pokemon_evolutions` | `name` | Toda la cadena evolutiva del pokémon | — |
| `search_best_pokeballs_for_evolution_line` | `name`, `variant` | Mejores pokébolas de cada pokémon de la línea | — |
| `list_user_collections` | — | Colecciones del usuario (`_id` + `name`) | api key |
| `search_pokemon_in_collection` | `collection_id`, `pokemon_name` | El pokémon y su línea evolutiva con el estado en la colección | api key |
| `search_go_hundos` | `name` | Los 100% de toda la familia evolutiva en la colección de GO (`owned` / `transfer` / `null`) | api key |
| `update_go_hundo_status` | `pokemon_keys`, `status` | Marca el 100% como `owned`, `transfer` (en camino) o `pending`; devuelve la familia actualizada. Única tool que escribe | api key |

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

## Autenticación (api key)

Las 5 tools de catálogo son públicas. Las dos de colecciones necesitan identificar al usuario,
y lo hacen con una **api key** de Poke Collection.

Crear una (requiere estar logueado, con el JWT del front):

```bash
curl -X POST http://<host>/poke-collection/api/api-keys \
  -H "Authorization: Bearer <jwt>" -H 'Content-Type: application/json' \
  -d '{"name":"MCP prod"}'
```

La respuesta trae `data.key` — **es la única vez que se ve en claro**; en la base sólo queda su hash sha256.
`GET /api/api-keys` lista las propias (sin el token) y `DELETE /api/api-keys/:id` la revoca.

Cómo se la pasás al MCP depende del transporte:

- **HTTP**: en el header de cada request al endpoint MCP — `x-api-key: pk_...` o `Authorization: Bearer pk_...`.
  Como el server HTTP es compartido, la identidad viaja por request y nunca se cachea entre usuarios.
- **stdio**: por entorno, con `POKE_COLLECTION_API_KEY`.

Una api key sólo sirve para **leer** las colecciones de su dueño: los endpoints de escritura y el export
siguen exigiendo el JWT.
