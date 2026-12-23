---
estado: cerrada
prioridad: alta
hito: 2
creada: 2026-12-23
tags:
  - kloze/incidencia
---

# Marcadores desincronizados del mapa

Al mover el mapa, los marcadores iban a otra velocidad.

**Causa:** `Marker` coloca una vista de Android encima del mapa, que se dibuja en otro hilo.

**Solución:** `ViewAnnotation`, que se dibuja dentro del mapa. Hay que llamar a `refresh()` cuando cambia el contenido.
