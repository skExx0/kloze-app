---
estado: cerrada
prioridad: alta
hito: 2
creada: 2026-12-22
tags:
  - kloze/incidencia
---

# Correos de registro limitados

El servidor de correo incluido en Supabase solo envía a miembros del equipo y con un límite muy bajo por hora. Con la confirmación por correo activada, los usuarios de la beta no podrían registrarse.

Comprobado el 22-12-2026: la confirmación por correo sigue **activada**.

Opciones:

1. Desactivar la confirmación por correo en Supabase (Authentication). Sin coste, pero permite registrarse con correos ajenos y no hay recuperación de contraseña por correo.
2. Configurar un SMTP propio con plan gratuito.

Para la beta cerrada basta la 1; antes de abrirla, pasar a la 2.

[Documentación de SMTP](https://supabase.com/docs/guides/auth/auth-smtp)

**Solución:** confirmación por correo desactivada el 22-12-2026 para la beta cerrada. Antes de abrirla al público hay que configurar un SMTP propio.
