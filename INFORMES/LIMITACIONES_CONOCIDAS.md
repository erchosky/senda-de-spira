# Limitaciones conocidas

- No se probó un iPad físico ni Safari real. WebKit de Playwright es una aproximación automatizada, no una certificación de iPadOS.
- No se probó instalación real desde la pantalla de inicio, Split View ni Stage Manager en hardware Apple.
- Playwright WebKit validó la caché completa; la desconexión forzada se ejecutó de extremo a extremo en Chromium y Firefox porque el adaptador de WebKit devolvía un error interno al recargar con la red forzada.
- Lighthouse 13 ya no ofrece una categoría PWA separada; la PWA se certifica mediante manifest, service worker, caché, offline y pruebas específicas.
- El progreso es local. Borrar los datos del sitio elimina la copia principal y las recuperaciones del mismo origen; hay que exportar JSON.
- La guía no afirma equivalencia técnica total entre Switch 2 y PC donde no existe una tabla oficial exhaustiva.
- Los enlaces externos requieren conexión; la guía y sus datos esenciales no.
