
# Stage 1: Build
FROM node:18-alpine AS builder

RUN apk add --no-cache git python3 make g++

WORKDIR /app

ARG GITHUB_TOKEN
ARG BRANCH=master

RUN git clone --depth 1 --branch $BRANCH https://NicooRama:${GITHUB_TOKEN}@bitbucket.org/NicooRama/poke-collection.git .

# Build client
WORKDIR /app/client

RUN npm ci --legacy-peer-deps

ARG VITE_AUTHENTICATION_API
ENV VITE_AUTHENTICATION_API=$VITE_AUTHENTICATION_API

RUN npm run build

# Build server
WORKDIR /app/server

RUN npm config set strict-ssl false
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
ENV PUPPETEER_SKIP_DOWNLOAD=true
ENV MONGOMS_DISABLE_POSTINSTALL=1
RUN npm ci --force

RUN npm run build

# Stage 2: Production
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
