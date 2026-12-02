---
created_at: 2026-12-02T04:37:29.898Z
role: solo
context_used_percent: 56.91
cwd: C:\Users\juanr\Documents\Github\Amigo-Secreto
source_file: handoff-20261202-003729.md
---

# Clean-Context Handoff

## Summary
Amigo Secreto completo y desplegado en https://amigosecreto.delfostrading.com. Next.js 16.4.6, React 19.3.1, Tailwind 4.3.5, TypeScript 6.0.3, ESLint 10, Drizzle 0.45, Postgres 17, Redis 7 y Bun 1.4.2. CI en verde con tipos, lint, 69 tests, migraciones, build y 6 E2E. Landing rediseñada con dos fotos generadas por Gemini 4 Hydrogen, USD por defecto y panel de organizador en dos columnas.

## Key Decisions
- Sorteo con derangement y exclusiones; cada receptor se cifra con AES-256-GCM usando HKDF(APP_SECRET, room_id) y la tabla assignments no tiene receiver_id.
- Reveal instantáneo o programado por sala; el sorteo se sella cuando la primera persona ve su papel.
- Links personales con token hasheado y regeneración desde el panel; sin cuentas ni emails.
- Migraciones con drizzle-kit check, advisory lock, db:verify y arranque del contenedor que falla si hay drift.
- TypeScript 6.0.3 en vez de 7.0.2 porque typescript-eslint aún no soporta 7.0.
- Dokploy con docker-compose.prod.yml, Postgres y Redis en red interna y dominio al servicio app:3000.
- Fechas formateadas a mano para evitar hydration mismatch entre Node y el navegador.

## Files Touched
- `src/app/page.tsx`
- `src/app/opengraph-image.tsx`
- `src/app/admin/[slug]/page.tsx`
- `src/app/sala/[slug]/page.tsx`
- `src/components/page-shell.tsx`
- `src/components/landing/room-preview.tsx`
- `src/server/rooms.ts`
- `src/lib/crypto.ts`
- `src/lib/draw.ts`
- `drizzle/0002_silly_lockheed.sql`
- `Dockerfile`
- `docker-compose.prod.yml`
- `.github/workflows/ci.yml`
- `e2e/golden-path.spec.ts`
- `public/images/hero.jpg`
- `public/images/exchange.jpg`

## Active Workers
- (None)

## Exact Next Step
No hay pendientes críticos. El repo está en main (commit 70a6e07 o posterior) y producción saludable. Si se retoma: revisar con el usuario cualquier ajuste visual del panel, y cerrar el agente amigo-art de Herdr (pane wF:p2) cuando ya no se use.

## Additional Notes
El sitio muestra aviso Not secure que el usuario pidió ignorar. El agente de Gemini quedó idle en el pane wF:p2.
