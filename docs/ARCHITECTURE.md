# Arquitectura

La aplicación separa cuatro capas:

1. `data/`: contenido maestro inmutable dividido por dominios.
2. `js/state` y `js/services`: progreso, persistencia, búsqueda, migraciones y cálculos.
3. `js/components`: piezas visuales reutilizables y seguras.
4. `js/views`: vistas cargadas bajo demanda mediante ES Modules.

`js/app.js` coordina las capas y utiliza delegación de eventos. El progreso no se mezcla con los JSON maestros. La build agrupa y minifica módulos, pero conserva divisiones dinámicas entre vistas.
