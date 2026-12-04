# Imagem de produção em 3 estágios, com Node 22 

# ==============================================================================
# ESTÁGIO 1: dependências de produção (deps)
# ==============================================================================
FROM node:22-alpine AS deps
WORKDIR /app
# O Prisma precisa do OpenSSL no Alpine Linux
RUN apk add --no-cache openssl
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# ==============================================================================
# ESTÁGIO 2: compilação TypeScript -> JavaScript e Prisma Client (builder)
# ==============================================================================
FROM node:22-alpine AS builder
WORKDIR /app
RUN apk add --no-cache openssl
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json ./
COPY prisma ./prisma
COPY src ./src
RUN npx prisma generate
RUN npm run build

# ==============================================================================
# ESTÁGIO 3: imagem final de execução (runner)
# ==============================================================================
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN apk add --no-cache openssl

# Só o necessário: dependências de produção, client do Prisma, código compilado e migrations
COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY package.json ./

# Segurança: roda como o usuário "node", e não como root
RUN chown -R node:node /app
USER node

EXPOSE 3333

# Aplica as migrations pendentes e inicia a API compilada
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/src/main/server.js"]
