# 03. Mapa de Personas y Roles

## Propósito

Este documento define quién usa ConcertaMe, qué necesita lograr y qué permisos debe tener dentro del sistema.

## Personas principales

### Cliente

Es la persona que necesita resolver un servicio técnico o manual en su zona.

Objetivos:

- encontrar un profesional confiable
- comparar opciones relevantes
- solicitar ayuda con rapidez
- coordinar fecha y hora
- pagar con seguridad
- dejar una valoración posterior

Restricciones:

- no necesita entender la operación interna de la plataforma
- no debe ver datos sensibles del profesional fuera de lo necesario

### Profesional

Es la persona o pequeño equipo que presta el servicio.

Objetivos:

- aparecer frente a demanda relevante
- mantener su perfil y disponibilidad actualizados
- responder solicitudes con rapidez
- enviar presupuestos
- cobrar y documentar el servicio

Restricciones:

- no debe poder aparecer si no está verificado y operativo
- no debe acceder a datos que no le correspondan de otros profesionales o clientes

### Operaciones / Admin

Es el equipo interno encargado de que la plataforma funcione de forma confiable.

Objetivos:

- aprobar o rechazar verificaciones
- intervenir incidencias
- supervisar pagos, disputas y refunds
- corregir estados en casos excepcionales
- mantener calidad de oferta y cumplimiento operativo

### Soporte

Es la función encargada de atender y escalar consultas o problemas.

Objetivos:

- responder dudas
- reconstruir historial de eventos
- derivar casos a operaciones o riesgo

## Matriz de permisos

| Acción | Cliente | Profesional | Operaciones / Admin | Soporte |
| --- | --- | --- | --- | --- |
| Crear cuenta | Sí | Sí | Sí | No |
| Completar perfil | Sí | Sí | No | No |
| Ver perfiles públicos | Sí | Sí | Sí | Sí |
| Crear solicitud | Sí | No | Sí | No |
| Aceptar solicitud | No | Sí | Sí | No |
| Abrir chat | Condicionado | Condicionado | Sí | Lectura |
| Definir disponibilidad | No | Sí | Override | No |
| Emitir presupuesto | No | Sí | Override | No |
| Autorizar cobro | Sí | No | Override | No |
| Emitir factura del servicio | No | Sí | Asistencia / override | No |
| Ejecutar refund | No | No | Sí | No |
| Gestionar verificación | No | No | Sí | No |
| Resolver disputa | No | No | Sí | Escala |

## Responsabilidades por rol

### Cliente

- describir correctamente la necesidad
- aportar datos de contacto y pago válidos
- aprobar o rechazar presupuestos
- valorar el servicio una vez completado

### Profesional

- mantener datos fiscales y de contacto actualizados
- respetar disponibilidad publicada
- responder dentro del SLA objetivo
- trabajar dentro de la plataforma en flujos críticos

### Operaciones / Admin

- custodiar la coherencia operativa de la plataforma
- intervenir solo cuando el sistema no resuelve un caso por sí mismo
- dejar trazabilidad de cambios manuales

### Soporte

- no modificar estados críticos sin autorización
- registrar motivo y contexto de cada escalado

## Reglas base

- ningún profesional puede quedar visible sin aprobación operativa
- ningún usuario interno puede modificar dinero o estados críticos sin trazabilidad
- el chat y el acceso al contacto deben respetar reglas de estado del servicio
