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

- En el Hito 2 solo se envía con la app abierta y dentro de un círculo.
- Todas las escrituras pasan por una cola: al pausar, los envíos pendientes se descartan y la pausa se guarda la última.
- Si no se sabe si la ubicación está en pausa (sin conexión al abrir), no se envía nada.
- Cerrar sesión borra la última ubicación.

## Perfiles de rastreo

| Perfil | Precisión | Distancia | Intervalo |
| --- | --- | --- | --- |
| `eco` | Balanceada | 100 m | 5 min |
| `balanced` (por defecto) | Balanceada | 40 m | 90 s |
| `realtime` | Alta | 10 m | 10 s |

`realtime` vuelve a `balanced` tras 1 hora o con la batería por debajo del 15 %.
