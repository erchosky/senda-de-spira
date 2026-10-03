# Errores y correcciones

## Hallazgos técnicos corregidos

| Gravedad | Hallazgo reproducible                                                                                  | Corrección                                                                                                                                              | Evidencia                                                            |
| -------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| P1       | Cambios críticos podían depender del guardado diferido durante una recarga inmediata en Firefox/WebKit | Guardado síncrono para checklist, favoritos, tema, capítulo, capturas, importación y reseteo; diferido solo para texto, filtros y memoria de navegación | Playwright: persistencia y exportación en Chromium, Firefox y WebKit |
| P1       | La importación válida no creaba una restauración automática del estado previo                          | Hasta tres copias `pre-import` antes de sustituir progreso                                                                                              | Test unitario y Playwright                                           |
| P1       | Actualización del service worker activada sin elección explícita                                       | Worker en espera, aviso de versión y mensaje `SKIP_WAITING`; recarga solo tras `controllerchange` solicitado                                            | Inspección estática y pruebas PWA                                    |
| P2       | Falta de migración para favoritos, tema y memoria                                                      | Esquema 5 con migración compatible desde v4 y la misma clave de almacenamiento                                                                          | Tests unitarios y Playwright de migración                            |
| P2       | Desbordamiento global a 768 px en los filtros                                                          | Rejilla adaptativa a dos columnas por debajo de 1.000 px                                                                                                | Matriz responsive automatizada                                       |
| P2       | Desbordamiento de 26 px a 320 px por el contador del encabezado                                        | Encabezado apilado en móvil                                                                                                                             | Matriz responsive automatizada                                       |
| P2       | Posible zoom al enfocar campos en iOS                                                                  | Controles de formulario a 16 px y objetivos táctiles de 44 px                                                                                           | Playwright en tres motores                                           |
| P2       | Metadatos iOS incompletos                                                                              | Capacidad standalone, barra de estado, título, `viewport-fit=cover`, formato telefónico desactivado y touch icon                                        | Test estático y Lighthouse                                           |
| P2       | El diálogo podía exceder una pantalla corta                                                            | Altura máxima y scroll interno                                                                                                                          | Playwright a 390 × 844                                               |
| P2       | `Object.groupBy` podía fallar en Safari/WebKit anterior                                                | Agrupación con `reduce` compatible                                                                                                                      | Typecheck, lint y Playwright WebKit                                  |
| P3       | Tema fijo y ausencia de retorno al último punto                                                        | Tema sistema/claro/oscuro, favoritos, última ruta y último paso                                                                                         | Playwright cross-engine                                              |

## Conteo

- P0: 0.
- P1: 3.
- P2: 7.
- P3: 1.

No se modificó el contenido editorial en esta segunda auditoría técnica.
