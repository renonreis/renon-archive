#!/bin/sh
# Liga e desliga o site novo em renon.dev: no-ar.sh sim | nao.
# O contêiner continua rodando nos dois casos; muda só se o Traefik manda as visitas para ele.
set -eu
cd "${PASTA:-/opt/renon-archive}"

case ${1:-} in
  sim) valor=true ;;
  nao) valor=false ;;
  *) echo "uso: no-ar.sh sim|nao" >&2; exit 2 ;;
esac

exec 9>.trava
flock -w 300 9
{ grep -v '^NO_AR=' .env || true; echo "NO_AR=$valor"; } > .env.novo
mv .env.novo .env
docker compose up -d --wait --wait-timeout 60
