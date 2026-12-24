---
estado: cerrada
prioridad: alta
hito: 4
creada: 2026-12-24
tags:
  - kloze/incidencia
---

# La app se cerraba al dar permisos

Con el móvil en modo oscuro, la app desaparecía al pulsar «Permitir» en una instalación nueva.

**Causa:** el icono se cambiaba solo al pasar a segundo plano, y la ventana de permisos ya cuenta como segundo plano. Para cambiarlo, Android desactiva el acceso con el que se abrió la app y la cierra (`disabled-package`).

**Solución:** el icono solo cambia si se confirma al elegir un tema en Ajustes.

**Para que no se repita:** probar cada versión con una instalación nueva, en modo oscuro y concediendo los permisos desde la app, no de antemano.
