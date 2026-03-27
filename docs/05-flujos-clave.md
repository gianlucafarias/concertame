# 05. Flujos Clave

## Propósito

Describir los recorridos operativos mínimos que ConcertaMe debe soportar en v1.

## 1. Onboarding de cliente

1. El usuario crea cuenta con email o proveedor social.
2. Completa datos básicos, ubicación y preferencias mínimas.
3. Acepta términos y políticas necesarias.
4. El sistema deja la cuenta lista para explorar y solicitar servicios.

Resultado esperado:

- cuenta activa
- perfil mínimo completo
- consentimiento registrado

## 2. Onboarding de profesional

1. El profesional crea cuenta.
2. Completa perfil público, especialidades, cobertura y tarifas orientativas.
3. Carga documentación de identidad y fiscalidad.
4. Configura membresía.
5. Operaciones revisa y aprueba o rechaza la verificación.
6. Solo tras aprobación queda visible y operativo.

Resultado esperado:

- perfil listo para ranking
- verificación aprobada
- capacidad operativa habilitada

## 3. Búsqueda y selección

1. El cliente indica categoría, urgencia y zona.
2. El sistema devuelve lista y mapa con profesionales elegibles.
3. El ranking pondera cobertura, disponibilidad, respuesta, valoración y precio orientativo.
4. El cliente abre un perfil y revisa bio, reseñas, disponibilidad y datos base.

Resultado esperado:

- shortlist útil y confiable
- filtros claros
- perfil comprensible

## 4. Solicitud y apertura de chat

1. El cliente crea la solicitud desde perfil o flujo guiado.
2. El profesional recibe notificación.
3. El profesional acepta o rechaza.
4. Si acepta, se crea conversación y se habilita el chat.
5. Si rechaza o expira, la solicitud se cierra sin chat operativo.

Resultado esperado:

- el contacto se da solo con intención real
- no se abre chat indiscriminado
- soporte puede auditar el historial

## 5. Agenda y reserva

1. El profesional publica disponibilidad semanal mediante reglas y excepciones.
2. El cliente ve slots elegibles en el perfil.
3. El cliente propone una franja.
4. El profesional confirma o propone ajuste.
5. El sistema bloquea el horario final aceptado.

Resultado esperado:

- agenda visible y mantenible
- sin overbooking
- con control humano suficiente para oficios manuales

## 6. Presupuesto y cobro

1. El profesional analiza la necesidad.
2. Emite presupuesto formal con importe, alcance y condiciones.
3. El cliente aprueba o rechaza.
4. Si aprueba, el sistema autoriza o cobra la seña definida.
5. Los eventos económicos quedan registrados con idempotencia y trazabilidad.

Resultado esperado:

- precio final claro
- compromiso económico verificable
- posibilidad de intervención operativa ante fallos

## 7. Ejecución, factura y payout

1. El profesional marca inicio y luego finalización del trabajo.
2. El sistema prepara la factura del servicio para el profesional.
3. El profesional confirma o emite según el flujo definido.
4. La plataforma calcula su comisión.
5. Se genera la documentación de la comisión.
6. Se agenda y ejecuta el payout al profesional.

Resultado esperado:

- servicio cerrado con evidencia
- documentos vinculados al servicio correcto
- liquidación trazable

## 8. Cancelaciones y disputas

1. El cliente o el profesional solicitan cancelación o reportan incidencia.
2. El sistema valida si el estado permite cancelación automática.
3. Si no aplica regla automática, operaciones interviene.
4. Refund, retención o ajuste quedan auditados.
5. La solicitud se cierra con resolución final.

Resultado esperado:

- criterios previsibles
- impacto económico controlado
- soporte capaz de reconstruir el caso
