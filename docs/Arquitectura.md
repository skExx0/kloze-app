---
title: Arquitectura
tags:
  - kloze/tecnico
---

# Arquitectura

| Capa | Tecnología |
| --- | --- |
| App | Expo SDK 58, React Native, TypeScript |
| Mapa | MapLibre + OpenFreeMap |
| Backend | Supabase (Auth, PostgreSQL, Realtime) |
| Distribución | APK en GitHub Releases |

## Carpetas

| Ruta | Contenido |
| --- | --- |
| `App.tsx` | Sesión: muestra el acceso o la pantalla principal |
| `src/screens/` | Acceso, pantalla principal, paneles y permisos |
| `src/hooks/` | Círculos, ubicaciones en vivo y envío de la propia |
| `src/components/` | Mapa, marcadores, panel arrastrable, formularios |
| `src/services/` | Permisos, ubicación y todo el acceso a Supabase |
| `src/theme/` | Temas Blanco, Negro y Morado, y colores del mapa. Ver [[Diseño]] |
| `supabase/schema.sql` | [[Base de datos]] |

## Reglas

- Las pantallas nunca llaman a Supabase: siempre a través de `src/services/`.
- Nunca usar `tile.openstreetmap.org`.
- Paneles con opacidad alta fija, sin desenfoque en tiempo real.
- El canal `group:{id}` solo está abierto con `Mapa` en primer plano.

## Envío de la ubicación

- `tracking.ts` registra las tareas de Android y `sharing.ts` escribe en Supabase. Las tareas se definen al arrancar, desde `index.ts`.
- El estado de «compartiendo» se guarda en el teléfono, porque Android puede despertar a la app sin interfaz.
- Las operaciones de arrancar, pausar y cambiar de perfil van de una en una (`exclusive`), para que un arranque no pueda deshacer una pausa.
- Si no se sabe si la ubicación está en pausa (sin conexión al abrir), no se envía nada.
- Los avisos de zona sin conexión se guardan y se mandan con la siguiente ubicación.

## Perfiles de rastreo

| Perfil | Precisión | Distancia | Intervalo |
| --- | --- | --- | --- |
| `eco` | Balanceada | 100 m | 5 min |
| `balanced` (por defecto) | Balanceada | 40 m | 90 s |
| `realtime` | Alta | 10 m | 10 s |

`balanced` y `realtime` llevan notificación fija: sin ella, Android limita la ubicación en segundo plano a unas pocas veces por hora. `eco` no la lleva y puede retrasarse bastante.

`realtime` vuelve a `balanced` tras 1 hora o con la batería por debajo del 15 %. Su distancia de 10 m se filtra en la app, porque si Android no despierta a la app al estar quieto, no podría caducar.

## Zonas

El propio teléfono detecta la entrada y la salida, y lo anota en `location_history`. La primera lectura de una zona no se anota: solo sirve para saber de dónde se parte. No hay notificaciones push; la actividad del día se ve en la pestaña Zonas.
