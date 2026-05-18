#!/bin/sh
# docker/healthcheck.sh

# Vérifier si l'API est en cours d'exécution
wget --no-verbose --tries=1 --spider http://localhost:3010/api/v1/health || exit 1