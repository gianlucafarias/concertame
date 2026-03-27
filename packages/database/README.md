# database

Persistencia y acceso a datos del backend.

Incluye:

- esquema Drizzle para Postgres/PostGIS
- tablas de `audit_log`, `outbox` e idempotencia
- seed de desarrollo
- `MemoryDatabase` para tests e iteración local sin infraestructura externa

Regla:

- no debe convertirse en el lugar donde viva la lógica de negocio
