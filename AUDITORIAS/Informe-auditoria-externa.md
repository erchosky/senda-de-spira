# Auditoría de «Senda de Spira Vanilla»

Fecha de auditoría: 23 de julio de 2026  
Ámbito: exclusivamente Final Fantasy X de `Final Fantasy X/X-2 HD Remaster`, sin contenido de FFX-2, mods, randomizers, cheats ni edición de guardados.

## Veredicto

La entrega personalizada **no puede considerarse todavía una guía completa ni una réplica íntegra del contenido de FFX de la guía BradyGames**.

- De los 15 puntos exigidos, **9 están incluidos y clasificados de forma adecuada**, **5 están incluidos pero necesitan una corrección de clasificación, cronología o redacción** y **1 falta por completo**.
- La ausencia crítica es el **minijuego de los 12 cofres de Ruinas Omega**. La aplicación solo registra la coordenada de acceso a la zona.
- Los informes internos de “paridad exacta” comparan la entrega vanilla con una versión personalizada anterior denominada `v9`; **no comparan la aplicación con el PDF BradyGames**. Por tanto, no demuestran que el contenido del libro esté completo.
- La aplicación es una buena checklist cronológica, pero no contiene los equivalentes completos de las secciones enciclopédicas del libro: mecánicas básicas, catálogos íntegros de objetos/equipamiento, tablas completas de Blitzball y bestiario exhaustivo.
- La PWA carga y se adapta bien en Chromium, Firefox y WebKit, conserva el progreso y funciona sin red. Sin embargo, WebKit/Safari registra un error CSP que bloquea estilos dinámicos de las barras de progreso. También faltan safe areas y algunos controles táctiles miden menos de 44 px.

## Matriz de los 15 puntos críticos

| # | Elemento requerido | PDF BradyGames | Custom | Clasificación | Corrección necesaria |
|---:|---|---|---|---|---|
| 1 | Tesoro de destrucción de Besaid | Recorrido de Besaid, tesoro Rod of Wisdom | `story.json` → `besaid-destruction` | Ambigüedad | Cambiar `missableStatus: none` por `dark-aeon-blocked` para el regreso tardío y explicar que Dark Valefor bloquea Besaid. |
| 2 | Energy Blast de Valefor | Besaid, tras obtener a Valefor | `aeons.json` → `valefor-energy-blast` | Error | `exitRisk` y `missableStatus` figuran como `none`. Debe marcarse como recuperable pero bloqueable por Dark Valefor. Sustituir “chica que guarda al perro” por una indicación exacta del perro tras hablar con la dependienta. |
| 3 | Tesoro de destrucción de Kilika | Recorrido de Kilika, Red Armlet | `story.json` → `kilika-destruction` | Correcto | Mantener. Aclarar que es necesario para Ánima, pero no permanentemente perdible. |
| 4 | Ganar el torneo obligatorio de Blitzball | Partido de historia; recompensa Strength Sphere | `equipment.json` → `luca-tournament-win` | Correcto | Mantener. La derrota no bloquea el 100 %, pero el partido y esa recompensa concreta no se repiten. |
| 5 | Tesoro de destrucción de Djose | Recorrido de Djose, Magic Sphere | `story.json` → `djose-destruction` | Correcto | Mantener. |
| 6 | Tesoro de destrucción de Macalania | Recorrido de Macalania, Luck Sphere | `story.json` → `macalania-destruction` | Correcto | Mantener la alerta de Dark Shiva. |
| 7 | Primers XIX, XX y XXI de Home | PDF impreso pp. 53-54 | `al-bhed-primers.json` → `primer-19`, `primer-20`, `primer-21` | Correcto | Mantener. Son los tres perdibles permanentes de Home. |
| 8 | Primer XXII de Bevelle | PDF impreso pp. 55-56 | `al-bhed-primers.json` → `primer-22` | Error cronológico | El registro es correcto, pero la ordenación de la UI puede colocar primero “Completar la ruta de destrucción de Bevelle”, porque ambos tienen `order: 500` y se desempata alfabéticamente. Asignar órdenes explícitos: Primer XXII antes del Claustro. |
| 9 | Tesoro de destrucción de Bevelle | PDF impreso p. 56 | `story.json` → `bevelle-destruction` | Ambigüedad | Explicar que el HP Sphere asociado a destrucción se obtiene obligatoriamente; Knight Lance es el cofre opcional y no activa la estatua de Ánima. No presentarlo como un perdible equivalente a Besaid/Macalania. |
| 10 | Buckler con Magic Counter | No está destacado en el recorrido Brady; contrastado externamente | `equipment.json` → `magic-counter-buckler` | Correcto | Mantener. Es una armadura anómala con una habilidad normalmente reservada a armas y la tienda móvil es temporal. |
| 11 | Durren | Tabla de agentes libres, PDF impreso p. 111 | `blitzball.json` → `durren-register` | Correcto con mejora | Precisar el disparador: desaparece al iniciar la secuencia de Sinh/derrotar sus aletas, no al punto de no retorno final dentro de Sinh. |
| 12 | Hablar con Wantz | Recorrido de Gagazet, PDF impreso p. 65 | `equipment.json` → `wantz` y duplicado en `micro-route.json` | Error | Se pierde la tienda garantizada, no toda posibilidad de conseguir equipo vacío de cuatro huecos: ciertos enemigos pueden soltarlo. Corregir `recovery`. |
| 13 | Sun Crest tras Yunalesca | PDF impreso pp. 70 y 79 | `celestial-weapons.json` → `crest-tidus`; aviso duplicado en `micro-route.json` | Error + duplicado | El registro principal figura como `missableStatus: none`, sin alerta y con ubicación genérica “Spira”; el duplicado microcronológico sí es correcto. Unificar ambos o hacer que el control de salida dependa del registro del Crest. |
| 14 | Arma No Encounters de Geosgaeno | Baaj y apartado No Encounters | `equipment.json` → `geosgaeno-no-encounters` | Correcto | Mantener el matiz: la pieza única es un arma con No Encounters; la habilidad sigue disponible normalmente en armaduras. |
| 15 | Cofres de Ruinas Omega | PDF impreso p. 78 solo ofrece una advertencia parcial | **No existe tarea** | **Falta crítica** | Añadir el minijuego completo: 4 grupos, 12 cofres, Mimics, desaparición permanente, no abandonar un grupo, no guardar/recargar a mitad de la secuencia y recompensa final de 99 Warp Spheres. |

Resultado: **14/15 presentes nominalmente; 9/15 listos, 5/15 corregibles y 1/15 ausente**.

## Hallazgos priorizados

### Faltas críticas

#### C1. Falta el minijuego de cofres de Ruinas Omega

No hay ninguna tarea sobre los 12 cofres. `data/coverage.json` declara falsamente cubierta la sección “Omega Ruins Chests” asociándola a `airship-9`, que solo contiene la coordenada `X72 Y35`. Acceder a la zona no equivale a completar el minijuego.

Corrección:

1. Crear `omega-ruins-chests` en `data/tasks/minigames.json` o un archivo específico.
2. Colocarlo antes de cualquier exploración de Ruinas Omega.
3. Marcarlo como `permanent` y `PERDIBLE`.
4. Explicar los cuatro grupos y los 12 premios en orden.
5. Indicar que un Mimic elimina los cofres restantes del grupo.
6. Indicar que alejarse del grupo también elimina los cofres sin abrir.
7. Advertir que guardar/recargar después de abrir cofres reinicia la secuencia sin restaurarlos.
8. Corregir la fila de cobertura para que apunte a esta tarea, no a `airship-9`.

Fuentes de contraste:

- GameFAQs: https://gamefaqs.gamespot.com/pc/190170-final-fantasy-x-x-2-hd-remaster/faqs/79145/omega-ruins-chests
- Jegged: https://jegged.com/Games/Final-Fantasy-X/Side-Quests/Omega-Ruins.html

#### C2. La afirmación de paridad completa no está demostrada

`docs/DIFFERENCES.md` afirma “Contenido omitido: ninguno” y `docs/CONTENT-PARITY-REPORT.md` presenta igualdad exacta entre `v9` y `Vanilla`. Las pruebas verifican hashes e inventarios de esas dos variantes internas. No extraen, enumeran ni comparan los elementos del PDF BradyGames.

Corrección:

- Renombrar el informe como “Paridad v9 → Vanilla”.
- Añadir una advertencia explícita: “Este informe no demuestra paridad con BradyGames”.
- Crear una matriz independiente por secciones del PDF y no dar una sección por cubierta solo porque exista una tarea vagamente relacionada.

#### C3. La cobertura del PDF original es parcial, no integral

El PDF dedica sus páginas impresas 2-167 de FFX a siete bloques principales. La aplicación conserva muy bien objetivos y checklists, pero no reproduce todo su contenido de referencia.

| Sección BradyGames | Cobertura custom | Veredicto |
|---|---|---|
| Game Basics, pp. 2-11 | Tareas resumidas de Sphere Grid y consejos dispersos | Parcial: faltan CTB, estados, fórmulas, tablas completas de habilidades, tipos de esferas y los dos mapas íntegros de Sphere Grid. |
| Characters & Aeons, pp. 12-17 | 7 fichas de personajes, 8 eones y tareas de overdrives | Parcial: faltan tablas completas de desarrollo, estadísticas y explicación mecánica detallada. |
| Items and Equipment, pp. 18-21 | Armas celestiales y 16 habilidades de equipo endgame | Parcial: faltan los catálogos completos de objetos, habilidades, personalización, armas/armaduras y tiendas. |
| Walkthrough, pp. 22-73 | 265 pasos microcronológicos, cofres y 37 jefes | Cobertura fuerte como checklist, pero no equivalente íntegro: faltan mapas, capturas, muchos datos de combate, inventarios de tienda y texto táctico completo. |
| Side Quests & Secrets, pp. 75-89 | Eones, celestiales, Arena, secretos de nave y Dark Aeons | Parcial-alta; queda invalidada como completa por la ausencia de los cofres de Omega y por resúmenes muy reducidos. |
| Blitzball, pp. 90-115 | 25 tareas y 6 bloques de consejos | Parcial grave: faltan reglas detalladas, técnicas, formaciones y tablas de progresión por nivel de equipos y agentes libres. |
| Bestiary, pp. 116-167 | 102 especies capturables y 37 jefes resumidos | Parcial grave: no es un bestiario completo; faltan enemigos no capturables y tablas de PV/PM/AP/guiles, robos, drops, resistencias, inmunidades y habilidades. |

Si el objetivo real es una guía de juego práctica, esta reducción puede ser deliberada. Si el requisito es “que no falte nada del original”, hay que añadir estos módulos.

#### C4. Switch 2: hay una contradicción factual interna

La fuente oficial de Nintendo para la versión publicada el 23/07/2026 confirma nuevas opciones oficiales de calidad de vida, entre ellas modo de alta velocidad y ausencia de encuentros. La vista `sources-view.js` lo reconoce, pero 578 tareas repiten `sin cambio jugable documentado para Switch 2`.

Esto no significa que deban añadirse mods. Son funciones oficiales de Switch 2. Dado que el usuario quiere una ruta vanilla sin utilizarlas, la redacción correcta sería:

> “La versión Switch 2 incorpora opciones oficiales de calidad de vida. Esta ruta se ha diseñado para jugar sin activar alta velocidad, ausencia de encuentros ni otras ayudas, por decisión de alcance.”

Fuente oficial: https://www.nintendo.com/us/store/products/final-fantasy-x-x-2-hd-remaster-switch-2/

### Errores

#### E1. El progreso visual infringe la CSP en WebKit/Safari

`index.html` permite únicamente `style-src 'self'`, pero `progress-card.js`, `dashboard-view.js` y `museum-view.js` crean estilos inline mediante `node.style`. WebKit 26.5 registra:

> Refused to apply a stylesheet because its hash, its nonce, or 'unsafe-inline' does not appear in the style-src directive.

Consecuencia: el porcentaje textual y el guardado funcionan, pero las anchuras/anillos visuales de progreso pueden quedar bloqueados.

Corrección recomendada:

- Sustituir estilos inline por `<progress>` nativo o clases CSS predefinidas.
- No resolverlo añadiendo indiscriminadamente `'unsafe-inline'`, porque debilitaría la CSP.
- Añadir una prueba en WebKit con progreso distinto de 0 y 100.

#### E2. Orden incorrecto en Bevelle

`primer-22` y `bevelle-destruction` usan `chapter: 11` y `order: 500`. `route-view.js` desempata por título, por lo que “Completar la ruta…” puede aparecer antes de “Diccionario Al Bhed 22”, aunque el diccionario está antes del Claustro.

Corrección:

- `primer-22.order = 10`
- controles previos al Claustro `order = 20`
- `bevelle-destruction.order = 30`
- Knight Lance y HP Sphere después, según su recorrido real.

#### E3. Clasificaciones incoherentes de bloqueo por Eón Oscuro

- `valefor-energy-blast`: `exitRisk: none`, `missableStatus: none`.
- `besaid-destruction`: `exitRisk: none`, `missableStatus: none`.
- `crest-tidus`: `exitRisk: none`, `missableStatus: none`.

Los tres son recuperables, pero un regreso tardío queda bloqueado por Dark Valefor o Dark Bahamut. Deben usar `dark-aeon-blocked`, sin llamarlos perdibles permanentes.

#### E4. Wantz: consecuencia exagerada

No hablar con Wantz elimina su tienda de Macalania, pero no vuelve imposible obtener equipo vacío de cuatro huecos: varios enemigos pueden soltarlo. Sustituir:

> “Solo cargando un guardado anterior o en otra partida.”

por:

> “La tienda garantizada se pierde; el equipo vacío de cuatro huecos aún puede obtenerse como drop de ciertos enemigos, con mayor coste de tiempo y azar.”

### Ambigüedades

#### A1. Bevelle mezcla dos cofres distintos

El HP Sphere es el tesoro asociado a la Esfera de Destrucción y se recoge en el recorrido obligatorio. Knight Lance es opcional. La aplicación los menciona juntos y puede hacer pensar que ambos son necesarios para Ánima.

#### A2. Sun Crest está duplicado con dos verdades distintas

El registro `crest-tidus` no advierte del bloqueo; `route-save-after-yunalesca` sí lo hace correctamente. El usuario puede marcar uno sin el otro. Debe existir una única entidad coleccionable y un control de salida dependiente de ella.

#### A3. Terminología mezclada

La interfaz en español usa nombres ingleses como `Sun Crest`, `Magic Counter`, `No Encounters`, `Strength Sphere` y `Knight Lance`. Conviene mostrar el nombre de la localización española y el inglés entre paréntesis para que coincida con el idioma real elegido en Switch 2.

### Duplicados

No hay IDs duplicados, pero sí duplicación semántica:

- Wantz aparece como `wantz` y `route-gagazet-wantz-check`.
- Sun Crest aparece como `crest-tidus` y dentro de `route-save-after-yunalesca`.
- Varios tesoros aparecen como tarea de colección y como control microcronológico separado.

La duplicación es útil solo si los registros están enlazados por dependencias y comparten estado. Actualmente pueden divergir y cuentan como verificaciones independientes.

### Mejoras

- Añadir una vista fija “15 avisos críticos” independiente de filtros y paginación.
- Añadir iconos y etiquetas consistentes: permanente, bloqueable por Eón Oscuro, único de museo, opcional de Blitzball.
- En tareas recuperables, explicar la vía real de recuperación y no usar frases genéricas.
- Separar “contenido necesario para 100 %/trofeos” de “archivo de museo perfecto”.
- Incorporar un índice de tiendas temporales y NPC con condiciones de aparición.
- Añadir un anexo de discrepancias BradyGames vs. datos contrastados.

## Discrepancias del PDF BradyGames

El PDF es una referencia útil, pero no debe tratarse como verdad absoluta.

1. **Ruinas Omega:** el libro avisa de cofres con monstruos y desaparición del grupo, pero no documenta la secuencia completa de 12 premios, el premio final de 99 Warp Spheres ni el peligro de guardar/recargar a mitad. Para este punto, GameFAQs/Jegged son más completos.
2. **Bevelle:** el tesoro de destrucción relevante para Ánima es el HP Sphere obtenido en el recorrido obligatorio. Knight Lance es opcional. Deben mantenerse separados.
3. **Armas celestiales:** el PDF afirma de forma general que todas causan más daño cuanto más cerca está el usuario de sus PV máximos. Esa generalización no cubre correctamente las fórmulas particulares de Yuna/Lulu ni la relación inversa de Auron.
4. **Switch 2:** el libro es de 2014 y no puede documentar las nuevas opciones oficiales publicadas en 2026. La guía custom debe distinguir “contenido base de FFX International/HD” de “opciones oficiales de calidad de vida de Switch 2”.

## Auditoría web/PWA

### Pruebas superadas

| Prueba | Resultado |
|---|---|
| Instalación de dependencias | Correcta; 0 vulnerabilidades declaradas por npm |
| Lint, 16 pruebas y build | Superados |
| Chromium 390×844 | Sin desbordamiento horizontal |
| Chromium 1024×1366 | Sin desbordamiento horizontal |
| Chromium 1366×1024 | Sin desbordamiento horizontal |
| Chromium 1440×900 | Sin desbordamiento horizontal |
| WebKit 26.5 emulando iPad Pro 11" (834×1194) | Render correcto, sin desbordamiento horizontal |
| Firefox 152, 1440×900 | Render correcto, sin desbordamiento horizontal |
| Persistencia tras recarga | Correcta en Chromium y WebKit mediante `localStorage` |
| Recarga sin red | Correcta en Chromium; WebKit mostró la aplicación y el aviso offline |
| Manifest e iconos | Presentes, `display: standalone`, iconos 192/512 y maskable |
| Navegación por teclado | Skip link, foco visible y estructura semántica presentes |
| Reducción de movimiento | Implementada mediante `prefers-reduced-motion` |

### Problemas PWA y responsive

1. **CSP de Safari/WebKit:** error confirmado; corregir estilos dinámicos.
2. **Safe areas:** no se usa `env(safe-area-inset-top/right/bottom/left)`. Añadir padding a cabecera, navegación, contenido, avisos fijos y diálogos para modo instalado.
3. **Controles táctiles pequeños:** `.task-toggle` mide 31×31 px, los botones de captura 27 px y los enlaces de navegación 42 px. Elevarlos a un mínimo real de 44×44 px.
4. **Texto auxiliar demasiado pequeño:** hay textos de 0.58-0.69 rem. En iPad se leen, pero no son cómodos en móvil ni con visión reducida. Usar 0.75 rem como mínimo práctico para metadatos y 0.875 rem para acciones.
5. **Instalación:** manifest y service worker están preparados, pero la PWA solo será instalable desde HTTPS o localhost; abrir el ZIP como `file://` no sirve.
6. **Progreso por navegador:** la persistencia es local y correcta, pero no sincroniza entre Safari, Chrome u otros dispositivos. La exportación/importación JSON es la única transferencia.
7. **Actualizaciones:** el cambio de caché no borra `localStorage`, lo cual es positivo. Conviene mostrar un aviso de nueva versión antes de `skipWaiting`, especialmente durante una sesión larga.

## Correcciones exactas por archivo

### Datos y contenido

- `data/tasks/minigames.json`
  - Añadir `omega-ruins-chests` con los 12 premios, reglas, consecuencias y recuperación mediante guardado previo.
- `data/coverage.json`
  - Sustituir la falsa correspondencia `Omega Ruins Chests → airship-9`.
- `data/tasks/aeons.json`
  - Corregir `valefor-energy-blast` a `dark-aeon-blocked`; mejorar la ubicación del perro.
- `data/tasks/story.json`
  - Corregir la clasificación de Besaid.
  - Explicar en Bevelle que HP Sphere es automático y Knight Lance opcional.
- `data/tasks/al-bhed-primers.json`
  - Dar prioridad explícita a `primer-22` antes del Claustro.
- `data/tasks/celestial-weapons.json`
  - Completar `crest-tidus` con ubicación, plazo, consecuencia, recuperación y alerta Dark Bahamut.
- `data/tasks/micro-route.json`
  - Convertir el control tras Yunalesca en dependencia de `crest-tidus`, no en segundo objetivo independiente.
- `data/tasks/equipment.json`
  - Corregir recuperación de Wantz.
  - Mantener Buckler y Geosgaeno; añadir nomenclatura española/inglesa.
- Todos los `data/tasks/*.json`
  - Sustituir las 578 notas falsas de “sin cambio jugable documentado para Switch 2” por una nota de alcance que reconozca las opciones oficiales y explique que la ruta no las utiliza.

### Informes internos

- `docs/DIFFERENCES.md`
  - Cambiar “Contenido omitido: ninguno” por “Sin diferencias frente a v9; paridad con BradyGames no evaluada”.
- `docs/CONTENT-PARITY-REPORT.md`
  - Renombrar el alcance como `v9 vs. Vanilla`.
  - Añadir la matriz PDF vs. Custom de este informe.
- `docs/FINAL-AUDIT.md`
  - Añadir pruebas WebKit/Firefox, CSP, safe areas, targets táctiles y Omega.

### PWA

- `index.html`
  - Mantener CSP estricta, pero eliminar su conflicto con estilos inline.
  - Añadir metadatos de modo instalado que sean necesarios y soporte de safe areas mediante CSS.
- `js/components/progress-card.js`, `js/views/dashboard-view.js`, `js/views/museum-view.js`
  - Sustituir `style: { width: ... }` y `--progress` inline por `<progress>` o clases.
- `js/utils/dom.js`
  - Evitar que el helper emita estilos inline bajo esta CSP.
- `css/components/checklist.css`
  - Aumentar `.task-toggle` y `.capture-buttons button` a 44×44 px.
- `css/components/navigation.css`
  - Elevar los enlaces a 44 px y aplicar safe-area superior/lateral.
- `css/responsive.css`
  - Añadir reglas para safe areas y elevar tamaños mínimos de texto.
- `tests/pwa-interface.test.mjs`
  - Añadir prueba que prohíba estilos inline bajo la CSP actual.
  - Añadir verificación de targets táctiles y safe areas.
  - Añadir prueba funcional WebKit con progreso no nulo.

## Prioridad recomendada

1. Añadir y verificar los cofres de Ruinas Omega.
2. Corregir notas y alcance de Switch 2.
3. Corregir CSP en Safari/WebKit.
4. Unificar Sun Crest y reclasificar Besaid/Valefor.
5. Corregir orden de Bevelle y recuperación de Wantz.
6. Ajustar targets táctiles y safe areas.
7. Decidir si el producto será una checklist práctica o una réplica completa de BradyGames. Si debe ser completa, añadir los módulos enciclopédicos faltantes antes de volver a afirmar paridad.

