# Amigo Secreto

[![CI](https://github.com/ElAdagioDeJP/Amigo-Secreto/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/ElAdagioDeJP/Amigo-Secreto/actions/workflows/ci.yml)

[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19.3.1-087EA4?logo=react&logoColor=white)](https://react.dev)
[![Bun](https://img.shields.io/badge/Bun-1.4.2-fbf0df?logo=bun&logoColor=000)](https://bun.sh)
[![Postgres](https://img.shields.io/badge/Postgres-17-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![Drizzle](https://img.shields.io/badge/Drizzle_ORM-0.45-C5F74F?logo=drizzle&logoColor=000)](https://orm.drizzle.team)

Amigo secreto para oficina o familia. Se crea una sala, se define el monto mínimo, se cierra la lista y se sortea. Nadie ve la lista completa, ni quien organiza.

**En vivo:** [amigosecreto.delfostrading.com](https://amigosecreto.delfostrading.com)

![Landing](docs/landing.png)

<p align="center">
  <img src="docs/reveal.png" width="320" alt="Tu papel" />
</p>


## Stack

- Next.js 16.4.6 (App Router) + React 19.3.1
- Tailwind 4.3.5, shadcn (base-nova), magicui
- TypeScript 6.0.3, ESLint 10
- Postgres 17 + Drizzle ORM
- Redis 7 para rate limit
- Bun 1.4 como package manager
- Vitest para el núcleo, Playwright para el flujo

## Cómo se guarda el secreto

El sorteo produce una permutación en memoria. Cada receptor se cifra por separado con AES-256-GCM usando una llave derivada de `APP_SECRET` y el `room_id` con HKDF-SHA256. La tabla `assignments` no tiene columna `receiver_id`: solo `giver_id` y `ciphertext`.

Sin `APP_SECRET` no hay mapa, aunque alguien lea toda la base. El receptor se descifra únicamente en la petición que trae el token personal de quien regala y que pasa la compuerta de reveal.

## Local

```bash
cp .env.example .env
bun install
bun run db:up        # Postgres en 55433, Redis en 6380
bun run db:migrate
bun run dev
```

`APP_SECRET` debe tener al menos 16 caracteres. En producción usa uno generado con `openssl rand -hex 32`.

## Scripts

| Script | Qué hace |
| --- | --- |
| `bun run dev` | Servidor de desarrollo |
| `bun run build` | Build de producción (corre `db:check` antes) |
| `bun run test` | Tests del núcleo de sorteo, cifrado y tokens |
| `bun run test:e2e` | Playwright del camino dorado |
| `bun run db:up` / `db:down` | Levanta o baja Postgres y Redis |
| `bun run db:generate` | Genera una migración desde `src/db/schema.ts` |
| `bun run db:check` | Verifica que el historial de migraciones no tenga conflictos |
| `bun run db:migrate` | Aplica migraciones bajo un advisory lock |
| `bun run db:verify` | Falla si la base no tiene exactamente las migraciones del repo |
| `bun run db:reset` | Borra los volúmenes y vuelve a migrar |

## Candados de migraciones

1. `drizzle-kit generate` es el único camino para cambiar el esquema. `push` no existe como script.
2. `drizzle-kit check` corre en `prebuild` y detecta migraciones duplicadas o en conflicto.
3. `scripts/db-migrate.mjs` aplica con `pg_advisory_lock`, así dos contenedores no migran a la vez.
4. `scripts/db-verify.mjs` compara el journal contra `drizzle.__drizzle_migrations`. Si falta una migración o sobra una, el contenedor no arranca.

## Deploy (Dokploy)

Ya está desplegado en [amigosecreto.delfostrading.com](https://amigosecreto.delfostrading.com): proyecto **Amigo Secreto**, servicio Compose, repo `main` y `docker-compose.prod.yml`.

Para actualizar: push a `main` y pulsa **Redeploy** en Dokploy. El contenedor corre `db-migrate && db-verify && server.js`. Si `verify` falla, Dokploy deja viva la versión anterior.

Variables del compose: `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `APP_SECRET`. El dominio apunta al servicio `app` en el puerto `3000`. El health check es `GET /api/health`.

## Estructura

```
src/app          rutas y server actions
src/server       lógica de salas, sesiones y sorteo
src/lib          crypto, draw, tokens, rate limit
src/db           esquema y cliente de Drizzle
scripts          migración, verificación y flujo de prueba
drizzle          migraciones SQL generadas
e2e              Playwright del camino dorado
```
