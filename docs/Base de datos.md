---
title: Base de datos
tags:
  - kloze/tecnico
---

# Base de datos

Proyecto `kloze` en Supabase, plan gratuito, región París (`eu-west-3`). El esquema completo está en `supabase/schema.sql`.

```mermaid
erDiagram
    groups ||--o{ group_members : tiene
    groups ||--o{ safe_zones : tiene
    users ||--o{ group_members : pertenece
    users ||--o| last_locations : comparte
    users ||--o{ location_history : registra
    users ||--o| user_settings : elige
    safe_zones |o--o{ location_history : "entrada y salida"
```

## Quién puede hacer qué

| Tabla | Leer | Escribir |
| --- | --- | --- |
| `groups` | Miembros | El propietario cambia el nombre o borra |
| `group_members` | Miembros del mismo círculo | Cada uno cambia su nombre o se va |
| `last_locations` | Uno mismo y los círculos donde comparte la ubicación exacta | Solo uno mismo |
| `approximate_locations` | Uno mismo y sus círculos | Nadie: la rellena un disparador |
| `join_requests` | Quien la envía y quien administra | Se crea al unirse; ambos pueden descartarla |
| `safe_zones` | Miembros | Miembros |
| `location_history` | Uno mismo y sus círculos, desde que ambos están en él y si comparte la exacta | Solo uno mismo (añadir y borrar) |
| `user_settings` | Solo uno mismo | Solo uno mismo |

Sin iniciar sesión no se accede a nada.

## Funciones para la app

- `create_group(group_name, member_name)` crea el círculo y añade a quien lo crea como propietario.
- `join_group(code, member_name)` une por código. Devuelve `status`: `joined`, `pending` o `invalid`. Con demasiados fallos, `too_many_attempts`.
- `approve_request(target_group, target_user)` aprueba una solicitud. Solo quien administra.
- `remove_member(target_group, target_user)` expulsa y cambia el código. Solo quien administra.
- `regenerate_invite_code(target_group)` cambia el código. Solo quien administra.
- `delete_account()` borra la cuenta de quien la llama.

> [!important] Modo fantasma
> Con `is_paused = true`, `lat` y `lng` deben ser `null`. La base de datos rechaza lo contrario, así que al pausar no queda guardada la última posición en `last_locations`.

## Mantenimiento

`pg_cron` borra cada hora el historial más antiguo que los días que ha elegido cada persona en `user_settings` (1 si no ha elegido).

## Comprobado el 22-12-2026

- Un extraño no ve ninguna fila y no puede entrar sin código.
- Nadie puede escribir la ubicación de otra persona, ascenderse a propietario ni cambiar `plan_tier`.
- Un miembro nuevo no ve el historial anterior a su llegada.
- Un miembro expulsado deja de ver ubicaciones.

> [!note] Avisos aceptados
> El asesor de Supabase avisa de que `create_group` y `join_group` son `SECURITY DEFINER`. Es intencionado: son la única vía para crear membresías.

## Claves

La URL y la clave `publishable` están en el panel de Supabase y van en `.env`. La clave secreta (`service_role`) no debe aparecer nunca en la app ni en el repositorio.
