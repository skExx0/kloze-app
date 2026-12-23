---
estado: cerrada
prioridad: media
hito: 2
creada: 2026-12-22
tags:
  - kloze/incidencia
---

# Regenerar el código de invitación

El código no cambia nunca. Una persona expulsada que lo conserve puede volver a entrar.

Propuesta: función `regenerate_invite_code`, solo para el propietario, y ofrecerla al expulsar a alguien.

**Solución:** `regenerate_invite_code` y `remove_member`. Al expulsar a alguien el código cambia siempre.
