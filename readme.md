# Generar iconos
- pwa-asset-generator ./poke-collection.png ./public/icons --icon-only --favicon --background transparent --type png --opaque false


https://github.com/PokeMiners/pogo_assets

# MCP
El servidor MCP (`search_best_pokeball_for_pokemon`, `list_pokemon_forms`, `search_pokemon`,
`search_pokemon_evolutions`, `search_best_pokeballs_for_evolution_line`) vive en [mcp/](mcp/README.md).
Se levanta con `npm run mcp:start` y en deploy sube como el servicio `mcp` del docker-compose (puerto 9631).
