---
estado: cerrada
prioridad: alta
hito: 3
creada: 2026-12-23
tags:
  - kloze/incidencia
---

# GPS encendido en segundo plano

El punto azul del mapa pedía el GPS cada segundo, también con la app fuera de pantalla.

**Causa:** `NativeUserLocation` no se detiene al salir de la app. Antes lo cortaba Android, pero con el servicio en primer plano seguía activo.

**Solución:** usar `UserLocation`, que sí se detiene, y mostrarlo solo en la pestaña Mapa. No volver a `NativeUserLocation`.

Para comprobarlo: `adb shell dumpsys location`, con la app en segundo plano, no debe mostrar peticiones de `gps` de Kloze en el perfil Equilibrado.
