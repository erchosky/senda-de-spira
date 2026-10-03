# Rendimiento

- Las vistas secundarias se cargan mediante importación dinámica.
- La búsqueda utiliza un índice preprocesado y debounce.
- La ruta pagina 120 tareas por bloque.
- Las interacciones usan delegación de eventos.
- Una casilla de ruta actualiza únicamente su tarjeta y sus dependientes visibles.
- Los selectores invalidan su caché solo al cambiar la revisión del store.
- La build minifica CSS y JavaScript.
- El service worker precarga el shell, los módulos y los JSON para el uso offline.

El contenido maestro ocupa aproximadamente 1 MB de JSON antes de compresión y se beneficia de la compresión normal del hosting.
