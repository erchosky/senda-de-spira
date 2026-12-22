# Senda de Spira

**La libreta para completar Final Fantasy X sin dejarte nada por el camino.**

![Centro de mando de Senda de Spira con el radar de perdibles](docs/capturas/inicio-oscuro.webp)

| Estado        | Dónde funciona                                      | Hecho con                             |
| ------------- | --------------------------------------------------- | ------------------------------------- |
| 👉🏼👈🏻 A medias | Navegador, escritorio y móvil, también sin conexión | HTML, CSS y JavaScript sin frameworks |

Si te pones a completar Final Fantasy X al máximo hay una barbaridad de cosas que controlar, y algunas como te las saltes ya no tienes vuelta atrás. La idea de Senda de Spira es tener toda la ruta organizada para hacer una partida de museo sin dejarte nada por el camino.

Tiene tareas por zonas, colecciones, capturas de monstruos, radar de perdibles y seguimiento del progreso. Se guarda en el navegador y puedes exportar la partida para seguir desde otro dispositivo. Está pensada para International/HD y Nintendo Switch 2.

> Proyecto no oficial, sin afiliación con Square Enix ni Nintendo.

[Así se ve](#así-se-ve) · [Qué puedes hacer](#qué-puedes-hacer) · [Por dónde empezaría](#por-dónde-empezaría) · [Cómo usarla](#cómo-usarla) · [Cómo arrancarla en local](#cómo-arrancarla-en-local) · [Subirla para usarla desde cualquier sitio](#subirla-para-usarla-desde-cualquier-sitio) · [Cambios de la versión 11.1](#cambios-de-la-versión-111)

## Así se ve

**Centro de mando, tema claro**

![Centro de mando en tema claro](docs/capturas/inicio-claro.webp)

**Radar de perdibles**

![Lista de acciones que se pueden perder para siempre](docs/capturas/perdibles.webp)

**Ruta completa**

![Ruta por zonas con buscador y filtros](docs/capturas/ruta.webp)

**Museo**

![Criterios que cuentan para el porcentaje del museo](docs/capturas/museo.webp)

**En el móvil**

<img src="docs/capturas/movil.webp" alt="Guía paso a paso en un móvil" width="300">

_Capturas con nueve tareas de prueba marcadas. El móvil es una pantalla de 390 × 844 emulada en Chrome._

## Qué puedes hacer

- **647 tareas**: 640 cuentan para el porcentaje y 7 son registros opcionales.
- **102 especies** de monstruos con 10 capturas cada una (1.020 capturas).
- **Guía por fases** de las 17 zonas, con mapas de ruta, jefes, objetivos y checklist de fin de fase.
- **Perdibles**: un radar con todas las acciones irreversibles, ordenadas por gravedad y por fase.
- **Ruta completa** con buscador, filtros por categoría o estado, avisos y favoritos.
- **Secciones** de Museo, Colecciones, Blitzball, Monster Arena, Postgame, Registro y Fuentes.
- Incluye los **15 controles críticos** del archivo perfecto, como los 12 cofres de Omega.
- El progreso se guarda **solo en el navegador**. Se puede exportar o restaurar como JSON.

## Por dónde empezaría

Yo abriría la zona en la que voy jugando, marcaría las tareas y miraría el radar antes de avanzar. Si quiero seguir en otro navegador, guardo una copia JSON del progreso. Dejé las opciones de la guía ordenadas por lo que vas haciendo durante la partida.

## Cómo usarla

La web terminada se genera en `dist/`. Hay que servirla desde un alojamiento estático: si abres `index.html` directamente con doble clic, el navegador bloquea la carga de los JSON.

Para llevar la partida a otro dispositivo:

1. Abre **Fuentes y copias**.
2. Pulsa **Descargar copia JSON**.
3. En el otro dispositivo, pulsa **Restaurar copia JSON** y elige ese archivo.

Antes de restaurar, la app guarda automáticamente una copia del progreso anterior.

## Cómo arrancarla en local

Requiere Node.js 22 o posterior.

```bash
npm ci
npm run check   # tipos + lint + pruebas unitarias + build
npm run serve   # sirve dist/ en http://127.0.0.1:4173
```

| Script                               | Qué hace                                                                                                       |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `npm run build`                      | Genera `dist/` con esbuild y calcula la versión de caché del service worker a partir del contenido.            |
| `npm test`                           | Ejecuta las pruebas unitarias y de integridad de datos (`node --test`).                                        |
| `npm run test:e2e`                   | Ejecuta las pruebas end-to-end con Playwright en Chromium, Firefox y WebKit (antes: `npx playwright install`). |
| `npm run lint` / `npm run typecheck` | ESLint y comprobación de tipos con TypeScript sobre JavaScript (JSDoc).                                        |
| `npm run format:check`               | Comprueba el formato con Prettier.                                                                             |

### Estructura

```
index.html, sw.js, manifest.webmanifest   Shell de la app y PWA
js/            App: servicios, estado, componentes y vistas (una por sección)
css/           Estilos por capas y componentes
data/          Contenido en JSON (tareas, catálogos, guía por fases)
assets/        Iconos, imágenes y mapas de ruta SVG
scripts/       Build, servidor local y utilidades de auditoría
tests/         Pruebas unitarias (node:test) y e2e (tests/e2e, Playwright)
docs/          Arquitectura, accesibilidad, rendimiento y auditorías
INFORMES/      Informes de entrega y certificación
AUDITORIAS/    Comparativas con la guía BradyGames
evidence/      Capturas e informes Lighthouse
```

## Subirla para usarla desde cualquier sitio

Publica solo el contenido de `dist/`, conservando las rutas. Para instalarla como PWA se necesita HTTPS (en `localhost` no hace falta).

- **GitHub Pages**: ejecuta `npm run build` y publica la carpeta `dist/` (por ejemplo, con una GitHub Action de Pages).
- **Netlify o Cloudflare Pages**: comando de build `npm run build` y directorio de salida `dist`.

Cada build cambia la versión del service worker cuando cambia el contenido. Así, quien tenga la PWA instalada verá el aviso **«Nueva versión preparada»**.

Más detalles en `docs/PUBLISHING.md` y `docs/ARCHITECTURE.md`.

## Cambios de la versión 11.1

Correcciones de la auditoría técnica:

- **Guardado**: un guardado retrasado (notas o filtros) ya no puede pisar una tarea recién marcada. Si el almacenamiento está lleno o bloqueado, la app avisa en lugar de fallar.
- **Diálogos**: cerrar con Escape o con × ya no confirma la acción anterior. Por ejemplo, ya no ejecuta «Reiniciar todo».
- **PWA**: la versión de caché se calcula a partir del contenido. Antes estaba fija y las instalaciones nunca recibían JS ni CSS nuevos.
- **Buscador**: ya no pierde el foco mientras escribes en «Ruta completa».
- **Navegación**: «Paso a paso» y «Perdibles» se recuerdan como última sección y aparecen en la navegación inicial.
- **Cambio de zona**: avisa de los perdibles abiertos en todas las zonas que dejas atrás, y deja «Avanzar igualmente».
- **Monster Arena**: muestra las 35 creaciones, también las 8 originales.
- **Datos**: se ha reparado la tarea `route-sin-crystal-items`, que tenía las columnas desplazadas. Los objetivos de una fase ya pueden enlazar tareas de otra.
- **Copias**: restaurar acepta archivos `.json` aunque el sistema no informe del tipo MIME (iOS, Android). La fecha de «Última copia» se actualiza al exportar.
- **Servidor local**: ya no se cae con una URL mal formada y devuelve 404 para recursos que no existen.
- **Compatibilidad**: se ha retirado `toSorted()`, que exigía Safari 16. Ahora el mínimo es Safari/iPadOS 15.4, por `<dialog>`.
- **Pruebas**: hay pruebas nuevas para cada corrección.
