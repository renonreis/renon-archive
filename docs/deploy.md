# Deploy

```
push na main → testes → imagem em ghcr.io → VPS
```

O [workflow](../.github/workflows/ci.yml) tem quatro etapas, e cada uma só começa se a anterior passar:

1. **qualidade**: formatação, lint, tipos, testes, build e limite de JS num job; os testes de
   navegador em outros três, um por aparelho, ao mesmo tempo. Só passa se os quatro passarem.
2. **imagem**: monta o contêiner e sobe o site com o mesmo `compose.yml` da VPS. Pull request para
   aqui, sem permissão de gravar no registro. Na main, monta sem cache.
3. **guardar**: manda a imagem testada pra `ghcr.io/renonreis/renon-archive`, com o commit como versão.
4. **publicar**: pede à VPS, por SSH, que suba essa versão. Só roda com a variável `VPS_PRONTA`
   igual a `sim` no repositório.

## Na VPS

O site fica em `/opt/renon-archive`, com três arquivos copiados de [`deploy/`](../deploy) e um `.env`
que os scripts escrevem:

| Arquivo       | O que faz                                                                   |
| ------------- | --------------------------------------------------------------------------- |
| `compose.yml` | o contêiner e a rota no Traefik                                             |
| `publicar.sh` | sobe uma versão; se ela não ficar saudável, volta a anterior                |
| `no-ar.sh`    | `sim` manda as visitas de renon.dev pra este site; `nao` devolve pro antigo |

Esses três não se atualizam com o push. Mudou algum deles aqui, copie de novo pra VPS.

A chave do GitHub fica presa a um comando só, o `publicar.sh`, e não abre terminal. Com ela dá pra
pedir uma versão deste site, e mais nada. No `authorized_keys` do usuário de deploy:

```
restrict,command="sudo /opt/renon-archive/publicar.sh \"$SSH_ORIGINAL_COMMAND\"" ssh-ed25519 …
```

No GitHub, o ambiente `producao` aceita só a `main` e guarda cinco segredos: `VPS_CHAVE`,
`VPS_SERVIDOR`, `VPS_PORTA`, `VPS_USUARIO` e `VPS_IDENTIDADE` (a linha do `known_hosts`).

## Trocar o site antigo por este

Os dois convivem no mesmo Traefik. A rota deste tem prioridade maior, então a troca não derruba nada:

```sh
/opt/renon-archive/no-ar.sh sim                                       # este assume o renon.dev
docker compose -f /opt/renon.dev/docker-compose.prod.yml stop         # o antigo para, sem apagar nada
```

Use `stop`, nunca `down`: contêineres, banco e uploads continuam lá. Pra desfazer, ligue o antigo
antes de tirar este:

```sh
docker compose -f /opt/renon.dev/docker-compose.prod.yml start
/opt/renon-archive/no-ar.sh nao
```

## Voltar uma versão

```sh
/opt/renon-archive/publicar.sh <commit inteiro>
```

As imagens antigas ficam na VPS. De vez em quando, vale apagar as que não servem mais.
