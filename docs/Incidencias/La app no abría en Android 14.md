---
estado: cerrada
prioridad: alta
hito: 3
creada: 2026-12-23
tags:
  - kloze/incidencia
---

# La app no abría en Android 14

La 0.4.0 se cerraba al arrancar en Android 14 o superior.

**Causa:** se había bloqueado el permiso `DETECT_SCREEN_CAPTURE`, que `expo-screen-capture` usa al iniciarse en esas versiones. Se probó solo en un emulador con Android 11.

**Solución:** dejar de bloquearlo en la 0.4.1. Es un permiso normal, sin aviso para el usuario.

**Para que no se repita:** probar cada versión también en Android 14 o superior, y leer para qué usa una librería un permiso antes de bloquearlo.

**Comprobado:** en un emulador con Android 14, la 0.4.0 se cierra con ese error y la 0.4.1 abre.
