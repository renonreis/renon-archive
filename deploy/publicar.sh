#!/bin/sh
# Publica uma versão: publicar.sh <commit>. Se ela não subir saudável, volta a anterior.
# É o único comando que a chave do GitHub Actions consegue rodar na VPS.
set -eu
cd "${PASTA:-/opt/renon-archive}"

nova=${1:-}
case $nova in *[!0-9a-f]*) nova= ;; esac
[ ${#nova} -eq 40 ] || { echo "versão inválida" >&2; exit 2; }

exec 9>.trava
flock -w 300 9

touch .env
atual=$(sed -n 's/^VERSAO=//p' .env)

gravar() {
  { grep -v '^VERSAO=' .env || true; echo "VERSAO=$1"; } > .env.novo
  mv .env.novo .env
}
subir() { docker compose up -d --wait --wait-timeout 60; }

VERSAO=$nova docker compose pull --quiet
gravar "$nova"
if subir; then
  echo "no servidor: $nova"
  exit 0
fi

echo "a versão $nova não subiu" >&2
docker compose logs --tail 40 >&2 || true
if [ -n "$atual" ]; then
  gravar "$atual"
  subir && echo "voltou para $atual" >&2
fi
exit 1
