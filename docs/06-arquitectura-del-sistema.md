# 06. Arquitectura del Sistema

## Objetivo

Diseñar una base tecnológica que permita construir rápido sin hipotecar mantenibilidad, disponibilidad ni capacidad de evolución.

## Decisiones estructurales

- repositorio único con apps y paquetes separados
- backend como monolito modular
- despliegues independientes por superficie
- base de datos relacional como fuente de verdad
- proveedores externos detrás de adaptadores
- infraestructura managed-first

## Principios de arquitectura

### 1. Un modelo de dominio compartido

El negocio debe definirse una vez y exponerse con contratos claros a todas las superficies.

### 2. Bajo acoplamiento entre módulos

Las fronteras deben permitir modificar una parte del sistema sin contaminar todas las demás.

### 3. Control operativo explícito

Cada flujo crítico debe ser observable, corregible y auditable.

### 4. Evolución por extracción, no por anticipación

No se crearán microservicios antes de tener evidencia operativa o de equipo que lo justifique.

## Forma del repositorio

```text
apps/
  mobile/
  web/
  admin/
  api/
  workers/
packages/
  domain/
  sdk/
  database/
  config/
```

## Superficies del sistema

| Superficie | Responsabilidad principal |
| --- | --- |
| `mobile` | Experiencia principal del cliente y apoyo operativo del profesional. |
| `web` | Adquisición, SEO, landings y perfiles públicos. |
| `admin` | Herramientas internas de operación, riesgo y soporte. |
| `api` | Casos de uso, autenticación, validación, reglas de negocio e integración. |
| `workers` | Jobs, webhooks, conciliación, notificaciones y tareas asíncronas. |

## Módulos del backend

- `identity`
- `catalog`
- `geo`
- `professional-verification`
- `availability`
- `service-requests`
- `quotes`
- `bookings`
- `messaging`
- `payments`
- `billing`
- `memberships`
- `reviews`
- `notifications`
- `admin-ops`

## Diagrama de contexto

```mermaid
flowchart LR
    Client["Cliente Mobile"] --> API["API / Casos de uso"]
    ProApp["App de apoyo profesional"] --> API
    Web["Web pública"] --> API
    Admin["Panel Admin"] --> API
    API --> DB["PostgreSQL + Geo"]
    API --> Cache["Redis / Colas"]
    API --> Storage["Storage de objetos"]
    API --> Providers["Adaptadores a terceros"]
    Workers["Workers"] --> Cache
    Workers --> DB
    Workers --> Providers
```

## Base tecnológica de referencia

La base tecnológica inicial debe favorecer equipo compacto, velocidad y consistencia:

- TypeScript como lenguaje principal end-to-end
- framework móvil con soporte iOS y Android desde una base compartida
- framework web moderno para sitio público y paneles
- backend HTTP con soporte sólido para modularidad, validación y jobs
- PostgreSQL con soporte geoespacial
- Redis para colas, cache y rate limits
- storage de objetos para documentos, evidencias y adjuntos

Si se cambia alguno de estos pilares, debe emitirse ADR.

## Fronteras internas

- `packages/domain` no conoce infraestructura ni UI
- `apps/api` orquesta casos de uso y expone contratos
- `apps/workers` consume eventos y ejecuta side effects
- `packages/sdk` consume contratos de la API
- ningún frontend puede contener lógica de negocio crítica

## Estrategia de despliegue

- despliegues independientes por app o servicio
- entorno de producción inicial en una sola región con alta disponibilidad zonal
- backups automáticos de base de datos
- restauración probada
- pipelines separados por superficie
- rollback simple y rápido

## No objetivos para v1

- multi-region activa
- microservicios
- mesh de servicios
- búsqueda dedicada fuera de la base relacional
- motor de recomendaciones con ML
