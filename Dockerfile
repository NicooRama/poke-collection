
# Stage 0: Source
# El clone vive en su propio stage para que `--target mcp` no arrastre el build
# de client+server: BuildKit resuelve el grafo de stages y con `COPY --from=builder`
# tendria que materializar el stage entero aunque solo necesite /app/mcp.
FROM node:18-alpine AS source

RUN apk add --no-cache git

WORKDIR /app

ARG GITHUB_TOKEN
ARG BRANCH=master

RUN git clone --depth 1 --branch $BRANCH https://NicooRama:${GITHUB_TOKEN}@bitbucket.org/NicooRama/poke-collection.git .

# Stage 1: Build
FROM node:18-alpine AS builder

RUN apk add --no-cache git python3 make g++

WORKDIR /app

COPY --from=source /app /app

# Build client
WORKDIR /app/client

RUN npm ci --legacy-peer-deps

ARG VITE_AUTH0_DOMAIN
ARG VITE_AUTH0_CLIENT_ID
ARG VITE_AUTH0_AUDIENCE
ENV VITE_AUTH0_DOMAIN=$VITE_AUTH0_DOMAIN     VITE_AUTH0_CLIENT_ID=$VITE_AUTH0_CLIENT_ID     VITE_AUTH0_AUDIENCE=$VITE_AUTH0_AUDIENCE

RUN npm run build

# Build server
WORKDIR /app/server

RUN npm config set strict-ssl false
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
ENV PUPPETEER_SKIP_DOWNLOAD=true
ENV MONGOMS_DISABLE_POSTINSTALL=1
RUN npm ci --force

RUN npm run build

# Stage 2: Build MCP
# Toolchain propio (node 20 / TS 5) porque el MCP SDK necesita resolución de
# módulos nodenext, que el tsconfig del server (TS 4.x, commonjs) no soporta.
FROM node:20-alpine AS mcp-builder

WORKDIR /app/mcp

COPY --from=source /app/mcp/package.json /app/mcp/package-lock.json ./
RUN npm ci

COPY --from=source /app/mcp/tsconfig.json ./
COPY --from=source /app/mcp/src ./src

RUN npm run build

# Stage 3: MCP production
FROM node:20-alpine AS mcp

WORKDIR /app/mcp

COPY --from=mcp-builder /app/mcp/package.json /app/mcp/package-lock.json ./
RUN npm ci --omit=dev

COPY --from=mcp-builder /app/mcp/dist ./dist

ENV NODE_ENV=production
ENV MCP_TRANSPORT=http
ENV MCP_PORT=8081

EXPOSE 8081

CMD ["node", "dist/index.js"]

# Stage 4: Production (default target)
FROM node:18-alpine AS production

RUN apk add --no-cache python3 make g++

WORKDIR /app

# Install server production dependencies only
COPY --from=builder /app/server/package.json /app/server/package-lock.json ./server/
RUN cd server && npm config set strict-ssl false && \
    PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true \
    PUPPETEER_SKIP_DOWNLOAD=true \
    MONGOMS_DISABLE_POSTINSTALL=1 \
    npm ci --omit=dev

# Copy compiled server
COPY --from=builder /app/server/dist ./server/dist

# Copy compiled client (served statically by the server)
COPY --from=builder /app/client/build ./client/build

WORKDIR /app/server

ENV NODE_ENV=production

EXPOSE 8080

CMD ["node", "dist/app.js"]
