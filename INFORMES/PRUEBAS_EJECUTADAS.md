# Pruebas ejecutadas

## Código y build

| Comprobación                       | Resultado          |
| ---------------------------------- | ------------------ |
| `npm ci`                           | Correcto           |
| `npm run typecheck`                | Correcto           |
| `npm run lint`                     | Correcto           |
| `npm test`                         | 41/41              |
| `npm run build`                    | Correcto           |
| `npm run format:check`             | Correcto           |
| `npm audit --audit-level=moderate` | 0 vulnerabilidades |

## Navegador

La ejecución final de `npm run test:e2e` contiene 27 combinaciones: 25 superadas y 2 omisiones deliberadas. La matriz responsive de diez anchos se ejecuta una sola vez en Chromium para no triplicar una comprobación idéntica; el resto de pruebas esenciales se ejecuta en los tres motores.

Cobertura:

- diez rutas y recursos internos sin errores de consola ni respuestas 4xx/5xx;
- búsqueda individual de los 15 controles críticos;
- checklist, favorito, tema y última ruta después de recarga;
- exportación, importación, rechazo de JSON corrupto y copia previa;
- migración v4 → v5 sin pérdida;
- teclado y foco;
- PWA y caché offline;
- 320, 375, 390, 430, 768, 820, 1024, 1180, 1366 y 1440 px;
- controles de 16 px, diálogo y tactilidad.

El informe navegable está en `evidence/playwright-report/index.html`.

## Lighthouse

| Perfil         | Rendimiento | Accesibilidad | Buenas prácticas | SEO |                                 LCP | CLS |  TBT |
| -------------- | ----------: | ------------: | ---------------: | --: | ----------------------------------: | --: | ---: |
| Móvil simulado |          75 |           100 |              100 | 100 | 8.56 s modelados; 136 ms observados |   0 | 0 ms |
| Escritorio     |          95 |           100 |              100 | 100 |                              1.53 s |   0 | 0 ms |

Lighthouse móvil aplica ralentización simulada. Los informes HTML y JSON conservan los valores completos.
