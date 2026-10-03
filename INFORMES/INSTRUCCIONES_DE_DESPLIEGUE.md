# Instrucciones de despliegue

Publica el contenido de `dist/` en la raíz de un alojamiento estático con HTTPS.

Requisitos del servidor:

- servir `index.html`, `sw.js`, `manifest.webmanifest`, JSON, CSS, JavaScript e iconos con sus tipos MIME correctos;
- no reescribir `sw.js` a HTML;
- permitir que `404.html` permanezca disponible;
- mantener el scope del service worker en la raíz publicada;
- invalidar CDN cuando se cambie la build, sin borrar almacenamiento del navegador.

Verificación posterior:

1. Abre una vez con conexión.
2. Comprueba que el manifest sea instalable.
3. Recarga y navega por varias secciones.
4. Desconecta la red y repite la navegación.
5. Publica una versión de prueba superior y confirma que aparece el aviso **Actualizar ahora**.

No abras `dist/index.html` mediante `file://`: los navegadores bloquean módulos, JSON y service workers en ese modo.
