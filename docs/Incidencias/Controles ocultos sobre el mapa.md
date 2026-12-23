---
estado: cerrada
prioridad: alta
hito: 2
creada: 2026-12-23
tags:
  - kloze/incidencia
---

# Controles ocultos sobre el mapa

Al cerrar un panel desaparecían el nombre del círculo y el botón de centrar, aunque seguían respondiendo.

**Causa:** Android recorta lo que se dibuja sobre un `SurfaceView` según una región transparente que no se actualizaba.

**Solución:** una vista casi invisible que cubre todo el mapa (`surfaceCover` en `MapBackground.tsx`). No quitarla.
