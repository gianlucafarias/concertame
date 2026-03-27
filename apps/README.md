# Apps

Esta carpeta contiene las superficies ejecutables del producto.

- `mobile`: reservado para la app nativa futura
- `web`: MVP web activo con flujo de cliente, panel profesional y admin demo
- `admin`: reservado para una superficie interna separada si luego deja de convivir con `web`
- `api`: reservado para el backend real
- `workers`: reservado para jobs, webhooks y tareas asincronas

Regla actual:

- mientras el producto este en etapa de investor MVP, `apps/web` concentra las superficies visibles de demo
- cuando se introduzca backend real, los README de `web`, `api` y `workers` deben actualizarse en el mismo cambio
