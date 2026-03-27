# workers

Procesamiento asíncrono del sistema sobre BullMQ.

Queues actuales:

- `outbox`
- `notifications`
- `geo`
- `expirations`

Scripts:

```bash
export DATABASE_URL=postgresql://user:password@localhost:5432/concertame
export REDIS_URL=redis://127.0.0.1:6379
npm run dev --workspace @concertame/workers
npm run build --workspace @concertame/workers
```

Responsabilidades iniciales:

- consumo de outbox
- notificaciones
- geocoding y reintentos
- expiraciones y recordatorios
- el arranque bootstrappea eventos pendientes desde Postgres; si no hay `DATABASE_URL`, falla explícitamente
