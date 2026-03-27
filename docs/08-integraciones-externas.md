# 08. Integraciones Externas

## Propósito

Definir cómo se integrará ConcertaMe con terceros sin convertir a esos proveedores en la lógica central del producto.

## Reglas generales

- todo proveedor debe quedar detrás de un adaptador propio
- el dominio no debe depender de SDKs externos
- cada integración debe tener logging, métricas y fallback operativo
- los secretos se gestionan fuera del código
- ningún proveedor debe escribir directamente en el dominio sin pasar por validación interna

## Pagos

### Necesidades

- autorización y captura
- refunds parciales o totales
- comisiones sobre servicios
- soporte para marketplace o liquidación a terceros
- webhooks fiables
- conciliación

### Contrato interno mínimo

- `createPaymentIntent`
- `authorizePayment`
- `capturePayment`
- `refundPayment`
- `getPaymentStatus`
- `registerWebhookEvent`
- `schedulePayout`

### Requisitos de selección

- soporte sólido para split o liquidación a profesionales
- soporte para reintentos e idempotencia
- reporting y conciliación suficientes
- compatibilidad con el marco operativo en España

### Fallback operativo

- si falla la confirmación asíncrona, el pago queda en revisión
- si falla el webhook, workers consultan estado externo
- si falla payout, operaciones puede retener o reprocesar

## Facturación

### Modelo elegido

El profesional emite la factura del servicio con asistencia de ConcertaMe. La plataforma emite aparte su factura de comisión.

### Necesidades

- generación asistida de factura
- numeración y series compatibles con la operativa del profesional
- almacenamiento seguro del documento emitido
- asociación entre factura, cobro y servicio

### Contrato interno mínimo

- `prepareServiceInvoice`
- `issueServiceInvoice`
- `issueCommissionInvoice`
- `voidInvoice`
- `downloadInvoiceDocument`

### Fallback operativo

- si el proveedor fiscal falla, el servicio queda en estado `invoicing_pending`
- operaciones puede disparar emisión manual controlada
- toda intervención manual debe quedar auditada

## Mapas y geocoding

### Necesidades

- geocodificación de direcciones
- búsqueda por zona o radio
- visualización de mapa interactivo
- cálculo aproximado de cercanía y tiempo

### Reglas

- no exponer ubicación exacta del profesional si no es necesaria
- persistir coordenadas normalizadas y metadatos de fuente
- desacoplar el ranking del proveedor visual de mapas

### Fallback operativo

- si falla la geocodificación, permitir revisión o corrección manual
- si falla el mapa, la experiencia debe degradar a lista filtrada

## Comunicaciones

### Canales

- email transaccional
- notificaciones push
- SMS para casos de alta prioridad o fallback

### Casos de uso

- alta de cuenta
- verificación y aprobación
- solicitud recibida
- aceptación o rechazo
- presupuesto emitido
- recordatorio de agenda
- incidente de pago
- disputa o cancelación

### Fallback operativo

- reintentos controlados por cola
- canal alternativo según criticidad
- registro por mensaje para soporte

## Principio de sustitución

Si un proveedor deja de ser adecuado, ConcertaMe debe poder sustituirlo con un impacto concentrado en el adaptador y no en el dominio.
