# Informe de migración

La v9 original se conserva intacta. La migración importa directamente sus exportaciones de datos y genera JSON por dominio; no parte del texto visible de la interfaz.

Se conservan IDs, títulos, instrucciones, categorías, capítulos, fases, regiones, zonas, subzonas, pantallas, orden, fuentes, advertencias, dependencias, condiciones de disponibilidad, recuperabilidad, etiquetas de museo y reglas del porcentaje.

El destino añade nombres equivalentes normalizados (`description`, `countsForCompletion`, `dependencies`, `warning`, `defaultState`) sin modificar ni retirar los campos originales.
