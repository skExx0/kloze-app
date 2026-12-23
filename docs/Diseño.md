---
title: Diseño
tags:
  - kloze/diseno
---

# Diseño

Estilo cristal **sin desenfoque en tiempo real**: fondo casi opaco, degradado suave y borde claro. El desenfoque en vivo sobre un mapa en movimiento gasta batería y en Android no funciona bien con el modo rápido del mapa.

## Temas

| Tema | Fondo | Acento |
| --- | --- | --- |
| Blanco | `#ffffff` | `#17171a` |
| Negro | `#111113` | `#ffffff` |
| Morado | `#281b4e` | `#ffc542` |

De inicio se usa Blanco o Negro según el modo del teléfono. El tema se cambia en Ajustes.

Para añadir otro, basta con una entrada más en `src/theme/themes.ts`, con sus colores y los de su mapa.

## Logo

Una K cuyo brazo superior es un punto: una persona en el mapa. El punto es rojo en Blanco y Negro, y amarillo en Morado.

- `src/components/Logo.tsx` lo dibuja dentro de la app.
- `assets/icon-*.png` son las capas del icono de Android; `icon-monochrome.png` es la de los iconos temáticos.
- El icono del teléfono cambia con el tema al salir de la app (`useAppIcon.ts`). Algunos móviles tardan unos segundos.

## Personas

- Cada persona tiene un color según su orden de llegada al círculo, igual para todos.
- El anillo es la batería. Por debajo del 20 % cambia a rojo.
- La etiqueta del mapa es siempre blanca y opaca, para leerla al sol.

## Tipografía

Bricolage Grotesque (licencia OFL). Usar siempre `src/components/Text.tsx`, no el `Text` de React Native.

## Mapa

`src/theme/mapBase.json` es una versión simplificada del estilo Dark de OpenFreeMap, con marcadores como `@road` que cada tema sustituye por su color. Los nombres salen en español cuando existen.
