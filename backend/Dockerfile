# Dockerfile
FROM node:20-alpine AS builder

# Définir le répertoire de travail
WORKDIR /app

# Copier les fichiers package.json et package-lock.json
COPY package*.json ./

# Installer les dépendances
RUN npm install --legacy-peer-deps

# Copier le reste des fichiers du projet
COPY . .

# Générer le client Prisma avant la compilation
RUN npx prisma generate

# Générer le build de production
RUN npm run build

# Étape de production
FROM node:20-alpine AS production

# Définir l'environnement de production
ENV NODE_ENV=production

# Définir le répertoire de travail
WORKDIR /app

# Copier package.json et package-lock.json
COPY package*.json ./

# Installer uniquement les dépendances de production
RUN npm install --only=production --legacy-peer-deps

# Copier les fichiers prisma nécessaires
COPY --from=builder /app/prisma ./prisma

# Copier le client Prisma généré
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma

# Copier le build généré
COPY --from=builder /app/dist ./dist

# Copier le dossier uploads s'il existe
COPY --from=builder /app/uploads ./uploads

# Créer dossier pour stocker les uploads si nécessaire
RUN mkdir -p /app/uploads/avatars /app/uploads/documents /app/uploads/temp && \
    chmod -R 777 /app/uploads

# Exposer le port sur lequel l'application va s'exécuter
EXPOSE 3010

# Healthcheck pour vérifier si l'application est en cours d'exécution
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3010/api/v1/health || exit 1

# Add version label
LABEL org.opencontainers.image.version=${VERSION:-latest}
LABEL org.opencontainers.image.created=${BUILD_DATE:-unknown}
LABEL org.opencontainers.image.revision=${GIT_COMMIT:-unknown}

# Créer le script de démarrage
RUN echo '#!/bin/sh\n\
set -e\n\
\n\
# Générer le client Prisma en production pour s'\''assurer qu'\''il est à jour\n\
echo "Generating Prisma client..."\n\
npx prisma generate\n\
\n\
# Tenter d'\''appliquer les migrations, mais continuer même en cas d'\''échec\n\
echo "Attempting database migration..."\n\
npx prisma migrate deploy || echo "Migration failed, but continuing..."\n\
\n\
# Démarrer l'\''application\n\
echo "Starting application..."\n\
node dist/main\n\
' > /app/start.sh && chmod +x /app/start.sh

# Commande pour exécuter l'application
CMD ["/app/start.sh"]