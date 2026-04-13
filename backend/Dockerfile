# Etapa 1: dependencias
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev


# Etapa 2: imagen final
FROM node:20-alpine
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY src/ ./src/
COPY package.json ./


# Variables de entorno con valores por defecto
ENV NODE_ENV=production
ENV PORT=3000


EXPOSE 3000
CMD ["node", "src/index.js"]
