# Resultados PWA e iPad

## PWA

- Manifest válido con nombre, nombre corto, descripción, `start_url`, `scope`, modo standalone, colores e iconos 192/512/maskable.
- Apple touch icon y metadatos de instalación iOS.
- Service worker registrado en la raíz, caché `v11-1`, limpieza de versiones anteriores y fallback de navegación.
- Primera carga y navegación offline completas en Chromium y Firefox.
- En WebKit se verificó que la caché contiene el shell y los datos esenciales. La desconexión forzada de Playwright WebKit no se usa como afirmación de Safari real.
- Actualización voluntaria mediante aviso **Actualizar ahora**, mensaje `SKIP_WAITING` y recarga tras `controllerchange`.
- El cambio de versión conserva la clave de almacenamiento y migra del esquema 4 al 5.

## iPad automatizado

- WebKit a 820 × 1180 y 1180 × 820.
- Safe areas en cabecera, contenido, navegación y avisos.
- `viewport-fit=cover`.
- Campos de al menos 16 px y controles táctiles de 44 px.
- Diálogo dentro de 390 × 844 y con scroll interno.
- Tema claro y oscuro.
- Sin scroll horizontal global a 768, 820, 1024 y 1180 px.
- Capturas en `evidence/capturas/`.

## Distinción de evidencia

Esto es emulación WebKit y automatización de viewport. No equivale a probar Safari/iPadOS en un iPad físico ni el modo standalone real, Split View o Stage Manager.
