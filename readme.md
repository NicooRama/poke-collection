# Generar iconos
- pwa-asset-generator ./poke-collection.png ./public/icons --icon-only --favicon --background transparent --type png --opaque false


https://github.com/PokeMiners/pogo_assets

# MCP
El servidor MCP (`search_best_pokeball_for_pokemon`, `list_pokemon_forms`, `search_pokemon`,
`search_pokemon_evolutions`, `search_best_pokeballs_for_evolution_line`) vive en [mcp/](mcp/README.md).
Se levanta con `npm run mcp:start` y en deploy sube como el servicio `mcp` del docker-compose (puerto 9631).

# Deploy remoto
Deploya en `consus@192.168.1.38:~/Projects/poke-collection` (git pull + build/up de docker compose),
streameando la salida remota en vivo:

```bash
npm run deploy:remote <password>              # todos los servicios
npm run deploy:remote <password> mcp          # solo el MCP
npm run deploy:remote <password> app mcp      # varios
SSH_PASSWORD=<password> npm run deploy:remote mcp
```

Con `SSH_PASSWORD` seteada todos los posicionales se leen como servicios; si no, el primero es la
password. Los flags `--password` / `--service` siempre desambiguan. Los nombres se validan contra
los servicios de `docker-compose.yml` antes de abrir la sesion SSH.

Alternativa en PowerShell (requiere plink de PuTTY):

```powershell
.\deploy-remote.ps1 -Password "<password>" -Service mcp
```
