# api

Monolito modular Fastify del marketplace core.

Incluye:

- REST `/v1` para identidad, perfiles, búsqueda, disponibilidad, solicitudes, chat, presupuesto, booking y notificaciones
- OpenAPI en `/openapi.json` y UI en `/docs`
- SSE en `/v1/events`
- WebSocket por conversación en `/v1/ws/conversations/:id`
- auth bridge basada en `x-demo-user-id` para desarrollo

Scripts:

```bash
export DATABASE_URL=postgresql://user:password@localhost:5432/concertame
npm run dev --workspace @concertame/api
npm run test --workspace @concertame/api
npm run build --workspace @concertame/api
```

Regla:

- la lógica del negocio vive aquí o en `packages/domain`, no en las UIs
- en runtime la API usa Postgres como fuente de verdad; si no hay `DATABASE_URL`, no arranca
- `x-demo-user-id` sigue siendo el bridge temporal de auth para desarrollo
