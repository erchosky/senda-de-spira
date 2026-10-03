# Auditoría de la guía oficial BradyGames frente a Senda de Spira

Fecha de revisión: 23 de julio de 2026  
Proyecto revisado: `senda-de-spira-vanilla`  
Fuente de control: *Final Fantasy X/X-2 HD Remaster Official Strategy Guide* (BradyGames, 2014)

## Dictamen

No se puede confirmar todavía que la guía custom no omita nada.

La cobertura de los grandes objetivos del 100 % es muy alta: historia, 26 diccionarios Al Bhed, templos y esferas de destrucción, eones, armas celestiales, grabaciones de Jecht, Monster Arena, 102 capturas, creaciones, Dark Aeons, Nemesis, Penance, jefes, tablero, farmeo y recompensas únicas de blitzball están representados.

Sin embargo, el contraste con BradyGames y las fuentes auxiliares descubre **31 acciones o recompensas jugables que no tienen una fila independiente**, más **1 contenido extra opcional**, **10 tareas de Cactilios con instrucciones insuficientes** y cuatro bloques enciclopédicos que la aplicación no pretende reproducir. Por tanto, la guía sirve para terminar el juego y su postgame, pero aún no satisface literalmente el criterio «cada cofre, recompensa, visita y desvío como fila independiente».

No se ha modificado la aplicación durante esta auditoría.

## Alcance comprobado

La guía tiene 371 páginas PDF. El contenido de Final Fantasy X ocupa:

- páginas impresas 2–11: sistemas básicos;
- 12–17: personajes y eones;
- 18–21: objetos y equipo;
- 22–74: recorrido principal;
- 75–89: secundarias y secretos;
- 90–115: blitzball;
- 116–165: bestiario.

Las páginas PDF 168–169 son portadillas de Final Fantasy X-2 y la página PDF 170 inicia su contenido. Todo Final Fantasy X-2 quedó fuera del cruce.

Se revisó el texto completo de las páginas de Final Fantasy X, se contrastaron los mapas y tablas de objetos con las 615 tareas y los catálogos JSON, y se comprobó visualmente una muestra de páginas críticas de recorrido, Hogar Al Bhed, secundarias, trofeos, blitzball y bestiario.

## Huecos jugables confirmados

| ID | Elemento de BradyGames | Página impresa / PDF | Cobertura actual | Resultado | Observación |
|---|---|---:|---|---|---|
| G01 | Cofre de Remedy/Panacea en Llanura de los Rayos norte | 45–46 / 47–48 | Ninguna tarea | Falta | Los otros cofres de la zona sí están separados. |
| G02 | Cofre de 2 Mega-Potions en la Caverna del Orador Robado | 60 y 77 / 62 y 79 | Ninguna tarea | Falta | El inventario oficial de la zona lo incluye. |
| G03 | Cofre de Flexible Arm en la cámara oeste de la caverna | 60 y 77 / 62 y 79 | Ninguna tarea | Falta | La página 77 explica el uso del teletransportador. |
| G04 | Cofre de MP Sphere en la cámara oculta de la caverna | 60 y 77 / 62 y 79 | Ninguna tarea | Falta | No equivale a la Esfera de fortuna ya registrada. |
| G05 | Cofre de 2 X-Potions en la cámara oculta de la caverna | 60 y 77 / 62 y 79 | Ninguna tarea | Falta | Es un cofre distinto de los de la ruta principal. |
| G06 | Cofre de 4 Mega Phoenix en Templo de Baaj | 77 / 79 | `anima` solo menciona estatuas y acceso | Falta | Puede abrirse antes de entrar a la Cámara del Orador. |
| G07 | Cofre de Megalixir en Templo de Baaj | 77 / 79 | `anima` solo menciona estatuas y acceso | Falta | Segundo cofre fijo de Baaj. |
| G08 | Cofre fijo de Teleport Sphere en Ruinas Omega | 78 / 80 | `airship-9` solo cubre destino, jefes y capturas | Falta | Se obtiene activando los dos glifos y el puente. |
| G09 | Cofre fijo de Friend Sphere en la segunda zona de Ruinas Omega | 79 / 81 | Ninguna tarea | Falta | Está en el ramal izquierdo desde la entrada de la zona. |
| G10 | Cofre de Magic Sphere detrás de Omega Weapon | 79 / 81 | `boss-omega-weapon` no ordena volver a por él | Falta | Exige rehacer el trayecto después del combate. |
| G11 | Volver y saquear la Cámara del Orador de Besaid | 87 / 89 | Ninguna tarea | Falta | Evasion Sphere, Hi-Potion, White Magic Sphere, Elixir y 2 Potions; el acceso queda condicionado por Dark Valefor. |
| G12 | Volver y saquear la Cámara del Orador de Kilika | 87 / 89 | Ninguna tarea | Falta | Luck, Agility, Defense y Accuracy Sphere. |
| G13 | Volver y saquear la Cámara del Orador de Djose | 87 / 89 | Ninguna tarea | Falta | Luck, Agility y Magic Defense Sphere. |
| G14 | Volver y saquear la Cámara del Orador de Macalania | 87 / 89 | Ninguna tarea | Falta | Magic, Magic Defense y Accuracy Sphere; el acceso queda condicionado por Dark Shiva. |
| G15 | Saquear el tesoro posterior de Remiem | 87 / 89 | `minigame-belgemine-all` no lo enumera | Falta | Defense Sphere. |
| G16 | Volver por el tesoro posterior de la Cámara de Yojimbo | 87 / 89 | Ninguna tarea | Falta | Strength Sphere; es posterior a contratar al eón. |
| G17 | Reclamar 2 X-Potions por 5 rayos esquivados | 46 / 48 | Solo existe la meta final del emblema de Lulu | Falta | El cofre de la agencia entrega premios por hitos. |
| G18 | Reclamar 2 Mega-Potions por 10 rayos | 46 / 48 | Ídem | Falta | Recompensa única del hito. |
| G19 | Reclamar 2 MP Spheres por 20 rayos | 46 / 48 | Ídem | Falta | Recompensa única del hito. |
| G20 | Reclamar 3 Strength Spheres por 50 rayos | 46 / 48 | Ídem | Falta | Recompensa única del hito. |
| G21 | Reclamar 3 HP Spheres por 100 rayos | 46 / 48 | Ídem | Falta | Recompensa única del hito. |
| G22 | Reclamar 4 Megalixirs por 150 rayos | 46 / 48 | Ídem | Falta | El emblema de 200 rayos no confirma que se vacíe todo el cofre. |
| G23 | Repetir Wobbly Chocobo por la X-Potion adicional | 61 / 63 | `minigame-chocobo-license` solo pide completar las cuatro pruebas | Falta | El Elixir inicial queda implícito; la repetición no. |
| G24 | Repetir Dodger Chocobo por la Mega-Potion adicional | 61 / 63 | `minigame-chocobo-license` | Falta | Premio separado. |
| G25 | Repetir Hyper Dodger Chocobo por el Ether adicional | 61 / 63 | `minigame-chocobo-license` | Falta | Premio separado. |
| G26 | Repetir Catcher Chocobo por el Turbo Ether adicional | 61 / 63 | `minigame-chocobo-license` y `sigil-tidus` | Falta | No es el mismo objetivo que obtener el emblema con 0:0. |
| G27 | Completar el segundo circuito inicial de mariposas y cobrar Ether | 48 / 50 | `minigame-butterflies-1` solo identifica el primer circuito | Falta | Es la segunda zona del bosque. |
| G28 | Repetir el primer circuito tras Spherimorph y cobrar 2 Elixirs | 48 / 50 | Ninguna tarea | Falta | Nuevo nivel y nueva recompensa. |
| G29 | Repetir el segundo circuito tras Spherimorph y cobrar 2 Megalixirs | 48 / 50 | Ninguna tarea | Falta | Nuevo nivel y nueva recompensa. |
| G30 | Cobrar la Teleport Sphere de los circuitos finales post-nave | 48 / 50 | `sigil-kimahri` cubre los dos circuitos y el emblema, pero no este premio | Falta | Debe separarse del Jupiter Sigil de la nomenclatura europea. |
| G31 | Completar la secuencia de los 12 cofres de Ruinas Omega y obtener 99 Warp Spheres | 78 / 80 | `coverage.json` la asocia erróneamente a `airship-9`, que solo abre el destino | Falta | Cuatro grupos; requiere una cadena limpia con probabilidad aproximada de 1/240. Debe existir un guardado anterior a abrir el primer cofre. |
| G32 | Ver el vídeo extra *Eternal Calm* desde el menú HD | 89 / 91 | Ninguna tarea | Extra opcional | No es progreso interno de FFX ni trofeo de Switch; sí es contenido incluido en el remaster. |

### Recompensas que están cubiertas por una acción, pero no documentadas

No se consideran nuevas tareas obligatorias si se acepta que «completar la prueba» implica cobrar el premio, pero sus textos deberían informar del resultado:

- primer premio de Wobbly Chocobo: Elixir;
- primer premio de Dodger Chocobo: Lv. 1 Key Sphere;
- primer premio de Hyper Dodger Chocobo: Lv. 2 Key Sphere;
- primer premio de Catcher Chocobo: Lv. 3 Key Sphere;
- apertura de Monster Arena tras capturar la Llanura: Nirvana y 60 Farplane Winds;
- duelo central de Belgemine: 30 Power Spheres y Aeon’s Soul incluso si se pierde.

## Tareas presentes pero insuficientes para jugar sin otra guía

Las diez filas `cactuar-1` a `cactuar-10` existen, pero todas repiten una instrucción genérica. No indican la pista ni la ubicación de cada guardián. BradyGames, página impresa 76 / PDF 78, aporta:

| Guardián | Ubicación que falta en la tarea |
|---|---|
| Tomay | Oasis, cerca de la primera esfera de guardado. |
| Rovivea | Sanubia Este, esquina noroeste. |
| Chava | Sanubia Oeste, examinar el cartel de «20 % de descuento». |
| Alek y Aloja | Sanubia Central, espacio abierto entre las ruinas del norte. |
| Vachella | Sanubia Este, usar la esfera de guardado bajo la tienda. |
| Robeya | Sanubia Central, abrir el cofre del extremo oeste. |
| Isrra | Sanubia Oeste, dentro de un remolino; hay que salir y volver a entrar. |
| Elio | Entrar al Oasis desde el norte y después ir a la cubierta exterior de la nave. |
| Flaile | Regresar a la roca Cactilio; aparece detrás automáticamente. |

La fila global menciona que el rendimiento cambia los cofres, pero tampoco muestra la escala oficial: 1–2 esferas con nombre dan Poción; 3–6, Elixir; 7–8, Megalixir; 9–10, Friend Sphere. El Venus Sigil de la nomenclatura europea se obtiene igualmente al cerrar la misión.

## Cobertura que sí queda confirmada

| Bloque oficial | Resultado del cruce |
|---|---|
| Historia y jefes obligatorios | Presente; 37 jefes catalogados, incluido el final. |
| Diccionarios Al Bhed | Presentes los 26, con avisos fuertes para Hogar y Bevelle. |
| Templos y tesoros de destrucción | Presentes los seis del avance principal y el regreso de Zanarkand. Faltan los saqueos posteriores indicados en G11–G16. |
| Eones | Presentes Valefor, Ifrit, Ixion, Shiva, Bahamut, Yojimbo, Ánima y Hermanas Magus. |
| Overdrives y técnicas únicas | Presentes las técnicas de Tidus, Auron, Wakka, Kimahri, Yuna, Lulu y Rikku; también los Overdrives de eones. |
| Grabaciones de Jecht | Presentes las 10 grabaciones más la tarea de retorno temprano. |
| Armas celestiales | Presentes las siete armas, sus dos mejoras y los símbolos/emblemas. |
| Secretos de la nave | Presentes las tres contraseñas y seis coordenadas, con recompensa. |
| Monster Arena | Presentes 102 capturas, 13 creaciones de zona, 14 de especie, 8 originales y Nemesis. |
| Dark Aeons y Penance | Presentes las secuencias completas, incluidas las dos luchas de Ixion y las cinco de Yojimbo. |
| Blitzball para el 100 % | Presentes Jecht Shot, reels de Wakka, hitos de combates, fichajes prácticos, Durren y auditoría de premios únicos. |
| Tablero, equipo final y farmeo | Presentes rutas de tablero, objetivos de estadísticas, materiales, armaduras profesionales y métodos de AP/gil/esferas. |

## Información oficial no reproducida como enciclopedia

Esto no impide completar el juego, pero significa que la aplicación no contiene literalmente «todo lo que contiene BradyGames»:

1. **Bestiario completo:** BradyGames dedica 50 páginas a HP, MP, atributos, resistencias, botín, robos, sobornos y equipo soltado de cada enemigo. La custom conserva las 102 especies capturables, los jefes y las fuentes importantes de farmeo, pero no esas fichas completas.
2. **Base completa de blitzball:** la oficial incluye estadísticas por nivel, ubicación y técnicas clave de todos los equipos y agentes libres. La custom ofrece estrategia, recompensas y una plantilla recomendada, no una base de datos completa de jugadores.
3. **Tablas generales de objetos y equipo:** la oficial enumera todas las habilidades y materiales de personalización. La custom contiene 16 habilidades endgame y las configuraciones necesarias, no la matriz completa.
4. **Inventarios de tiendas:** la ruta custom señala comerciantes decisivos —O’aka, Wantz, Rin y compras únicas—, pero no registra cada tienda ni su inventario por capítulo.

Estos cuatro bloques deberían añadirse solo si se quiere convertir la aplicación en una enciclopedia además de una ruta interactiva. No son necesarios para subsanar los 30 huecos jugables anteriores.

## Diferencias que no son huecos

### Nombres de símbolos y emblemas

BradyGames usa la nomenclatura norteamericana, mientras que la custom usa la nomenclatura europea del remaster. Los cambios de nombre no indican armas o premios diferentes:

| Personaje | BradyGames (EE. UU.) | Custom |
|---|---|---|
| Tidus | Sun | Sun |
| Yuna | Moon | Moon |
| Auron | Mars | Saturn |
| Wakka | Jupiter | Mercury |
| Lulu | Venus | Mars |
| Kimahri | Saturn | Jupiter |
| Rikku | Mercury | Venus |

### Trofeos

La tabla de la página impresa 89 / PDF 91 corresponde a trofeos de plataformas con sistema de logros. Nintendo Switch y Switch 2 no usan esa lista como progreso de plataforma. Las acciones jugables importantes de la tabla ya están cubiertas —Penance, Nemesis, eones, armas, diccionarios, tablero, Jecht Spheres, blitzball y minijuegos—. No deben crearse duplicados solo con el nombre del trofeo.

### Secuencia aleatoria de Ruinas Omega

Los cuatro grupos forman un minijuego finito de 12 cofres. Un cofre trampa provoca un combate y elimina los cofres restantes de ese grupo; abrir los 12 tesoros consecutivos entrega 99 Warp Spheres. Aunque ningún premio es exclusivo y no existe un logro específico, sí es una meta razonable para una partida museo.

Debe guardarse **antes** de abrir el primer cofre y recargarse ese archivo si aparece una trampa. Guardar durante la secuencia no rompe por sí solo el contador, pero cargar un archivo creado después de haber empezado reinicia la cadena sin restaurar los cofres ya consumidos. Los tres cofres fijos de las ruinas siguen siendo objetivos separados G08–G10.

## Recomendación editorial

Antes de declarar una edición final:

1. crear 31 filas jugables independientes para G01–G31;
2. decidir si *Eternal Calm* se registra como extra no puntuable G32;
3. completar ubicación y pista en las diez tareas de Cactilios;
4. ampliar los textos de las seis recompensas implícitas;
5. mantener bestiario exhaustivo, plantilla total de blitzball, tablas completas de equipo e inventarios de tiendas como módulos opcionales, no como requisito para la ruta.

Con esas correcciones sí sería razonable certificar que no falta ninguna acción finita señalada por la sección de Final Fantasy X de BradyGames.

## Fuentes auxiliares usadas para resolver ambigüedades

- [GameFAQs 79145 · Exploring Spira](https://gamefaqs.gamespot.com/pc/190170-final-fantasy-x-x-2-hd-remaster/faqs/79145/exploring-spira): contenido exacto de las seis Cámaras del Orador citadas sin detalle por BradyGames.
- [GameFAQs 79145 · Omega Ruins Chests](https://gamefaqs.gamespot.com/pc/190170-final-fantasy-x-x-2-hd-remaster/faqs/79145/omega-ruins-chests): reglas, probabilidades y premios de la secuencia de 12 cofres.
- Las cuatro fuentes ya integradas en la custom —Eliteguias, Steam Community, GameFAQs 79145 y Jegged— se usaron únicamente para distinguir una omisión real de un cambio de nombre o una agrupación de tareas.
