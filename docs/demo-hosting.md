# Demo hosting

La demo web de ConcertaMe está preparada para publicarse como sitio estático en Netlify.

## Configuración incluida

- `netlify.toml`
  - `command = "npm run build:web"`
  - `publish = "apps/web/dist"`
  - `NODE_VERSION = "22"`
  - `VITE_FORCE_MOCK_API = "true"`
- `apps/web/public/_redirects`
  - incluye `/* /index.html 200` para que rutas SPA como `/search` y `/professional-profile/...` funcionen directo.

## Opción 1: la más rápida, Netlify Drop

1. Genera el build:

```bash
VITE_FORCE_MOCK_API=true npm run build:web
```

2. Abre [Netlify Drop](https://app.netlify.com/drop).
3. Arrastra la carpeta `apps/web/dist`.
4. Espera la URL pública `*.netlify.app`.

## Opción 2: deploy conectado al repo

1. Sube el repo a GitHub, GitLab o Bitbucket.
2. En Netlify elige `Add new project`.
3. Importa el repositorio.
4. Netlify debería leer `netlify.toml` automáticamente.
5. Si te pide confirmación manual:
   - Build command: `npm run build:web`
   - Publish directory: `apps/web/dist`
6. Lanza el deploy.

## Qué revisar al publicar

- `/`
- `/search`
- `/professional`
- `/professional-profile/sergio-ferrer-fontaneria`

## Nota sobre la demo

La web queda en modo demo con datos mock por defecto. Aunque no configures backend, la experiencia principal sigue funcionando para inversores.
