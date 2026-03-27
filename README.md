# ConcertaMe

ConcertaMe es una plataforma de servicios de confianza para conectar clientes con profesionales verificados en su zona, con foco inicial en Barcelona.

Este repositorio contiene la base documental del proyecto, la web Vite y el backend separado del marketplace dentro del mismo monorepo.

## Punto de entrada

- La guía principal está en [docs/README.md](docs/README.md).
- Las decisiones estructurales viven en [docs/adr/](docs/adr/).
- El rediseño del flujo cliente web está en [docs/plans/2026-03-07-client-flow-web-refresh-design.md](docs/plans/2026-03-07-client-flow-web-refresh-design.md).

## Cómo correr el MVP web

```bash
npm install
npm run dev:web
```

## Cómo correr el backend

API Fastify:

```bash
export DATABASE_URL=postgresql://user:password@localhost:5432/concertame
npm run dev:api
```

Workers BullMQ:

```bash
export DATABASE_URL=postgresql://user:password@localhost:5432/concertame
export REDIS_URL=redis://127.0.0.1:6379
npm run dev:workers
```

Verificaciones disponibles:

```bash
npm run lint:web
npm run typecheck:web
npm run build:web
npm run typecheck:backend
npm run test:backend
npm run build:backend
```

## Estado actual

- Base documental inicial creada para alinear producto, arquitectura, operación y roadmap.
- `apps/web` consume el backend para búsqueda, perfil público y disponibilidad; los flujos write todavía están migrándose desde la UI local.
- `apps/api` implementa la primera base backend del marketplace con Fastify, REST `/v1`, OpenAPI, SSE por usuario y WebSocket por conversación.
- `apps/workers` procesa outbox y jobs asíncronos sobre BullMQ.
- `packages/domain` contiene los tipos canónicos y las transiciones de negocio del backend.
- `packages/database` contiene esquema Drizzle/Postgres y el store persistente de la API; el store en memoria queda solo para tests.
- `packages/sdk` expone clientes tipados para REST, SSE y WebSocket.
- Toda decisión que cambie dominio, arquitectura o integraciones debe actualizar la documentación correspondiente.
- Todo `README.md` relevante debe mantenerse alineado con el estado real del repositorio.
