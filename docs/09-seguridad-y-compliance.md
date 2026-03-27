# 09. Seguridad y Compliance

## Objetivo

Proteger identidad, dinero, documentos y trazabilidad operativa sin convertir v1 en un proyecto de compliance sobredimensionado.

## Principios

- mínimo privilegio
- trazabilidad por defecto
- separación entre datos públicos, operativos y sensibles
- protección reforzada en flujos económicos
- controles prácticos antes que teóricos

## Autenticación

- registro y login con email
- proveedores sociales prioritarios: Google y Apple
- verificación de email para activar capacidades sensibles
- gestión de sesiones segura y revocable
- controles de rate limiting y protección ante abuso

## Autorización

- control de acceso basado en rol y contexto
- permisos internos separados entre soporte y operaciones
- acciones críticas protegidas por permisos específicos
- trazabilidad obligatoria para overrides manuales

## Protección de datos

- cifrado en tránsito para todo el sistema
- cifrado en reposo en base de datos y storage gestionado
- datos fiscales y documentos con acceso restringido
- exposición mínima de datos personales en UI pública
- retención definida según finalidad legal y operativa

## Documentos de identidad y fiscalidad

- uploads mediante storage seguro con referencias temporales controladas
- acceso solo para operaciones y procesos autorizados
- registro de quién consultó o modificó un expediente
- política de reemplazo y versionado documental

## Seguridad económica

- idempotencia en autorización, captura, refund y payout
- conciliación periódica con proveedor externo
- separación entre acción del usuario y confirmación financiera real
- alertas por discrepancia entre estado interno y externo

## Riesgo y fraude

Señales mínimas de riesgo:

- profesionales con documentos incompletos o inconsistentes
- múltiples cuentas ligadas a la misma información fiscal o bancaria
- actividad anómala en reseñas
- cancelaciones o refunds fuera de patrón
- intentos reiterados de mover la conversación fuera de la plataforma en estados no permitidos

## Compliance práctico para v1

- consentimiento explícito de términos y privacidad
- registro de consentimientos
- capacidad de exportar o corregir datos cuando aplique
- política de retención y borrado supervisado
- soporte para requerimientos legales y fiscales básicos

## Auditoría

Debe auditarse como mínimo:

- cambios de estado críticos
- aprobación o rechazo de verificación
- acciones manuales sobre pagos, refunds y payouts
- emisión, anulación o corrección de facturas
- acceso a expedientes sensibles

## Gestión de incidentes

- clasificación básica por severidad
- responsable asignado
- registro de causa, impacto, mitigación y resolución
- acciones post mortem si el incidente afecta dinero, datos o disponibilidad
