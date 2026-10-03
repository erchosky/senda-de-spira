# Inventario técnico final

- Aplicación: HTML, CSS y JavaScript nativo, sin React ni framework de interfaz.
- Lenguaje fuente: JavaScript ESM; TypeScript se usa solo para `checkJs`.
- Paquetes: npm con `package-lock.json`.
- Build: esbuild mediante `scripts/build.mjs`.
- Rutas: hash router, compatible con refresco y alojamiento estático.
- Contenido: JSON local en `data/` y `data/tasks/`.
- Estado: store local inmutable en memoria.
- Persistencia: `localStorage`, esquema 5, migraciones, validación, exportación/importación y recuperaciones previas.
- PWA: `manifest.webmanifest`, iconos locales y `sw.js`.
- Tests: Node Test Runner y Playwright.
- Despliegue: build estática en `dist/`; sin secretos ni servicios remotos obligatorios.

## Tamaño y número de archivos

- Proyecto entregable sin `.git` ni `node_modules`: 229 archivos antes del empaquetado final.
- Build: 65 archivos, aproximadamente 7,2 MB.
- Datos: aproximadamente 3,0 MB.
- Informes: aproximadamente 0,9 MB.
- Evidencias: aproximadamente 5,3 MB.

El ZIP de entrada se preservó fuera de esta copia. Commit base: `e498eb64add3921c4a7e5ca71a85f775908ae4f6`.
