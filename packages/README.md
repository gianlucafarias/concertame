# Packages

Esta carpeta contiene paquetes reutilizables y desacoplados de una superficie concreta.

- `domain`: tipos, reglas e invariantes del negocio ya usados por el MVP web
- `sdk`: reservado para clientes y contratos compartidos con la API futura
- `database`: reservado para persistencia y acceso a datos reales
- `config`: reservado para configuracion compartida y validacion de entorno

Estado actual:

- `domain` es el primer paquete vivo del monorepo
- el resto de packages existen como fronteras preparadas para la siguiente fase
