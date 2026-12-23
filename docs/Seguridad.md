---
title: Seguridad
tags:
  - kloze/tecnico
---

# Seguridad

## Servidor

- RLS en todas las tablas (ver [[Base de datos]]).
- Unirse a un círculo exige el código. Tras 10 códigos incorrectos en una hora, la cuenta tiene que esperar.
- Solo quien administra puede expulsar o cambiar el código. Al expulsar, el código cambia siempre.
- `delete_account` borra la cuenta, la ubicación y el historial.

## Teléfono

- La sesión se guarda cifrada con el almacén de claves del sistema (`secureStorage.ts`). Las sesiones antiguas se trasladan solas.
- Bloqueo opcional con huella o PIN, al abrir la app o tras 30 segundos fuera.
- Copias de seguridad de Android desactivadas.
- Aviso al abrir la app si ha entrado alguien nuevo en el círculo activo.

## Contraseñas

- Al registrarse o cambiarla: 10 caracteres o más, mayúsculas, minúsculas, un número, un símbolo, y sin el correo ni patrones comunes (`passwordRules.ts`).
- Cambiarla exige la actual y cierra la sesión en los demás dispositivos.
- Supabase exige lo mismo desde el 23-12-2026 (Authentication, proveedor Email), salvo el correo y los patrones comunes. Si se cambia allí, hay que cambiarlo también en la app.

## Límites conocidos

- [[Cifrado de extremo a extremo]]: hoy quien administra Supabase puede ver las ubicaciones.
- Sin correo configurado no se puede recuperar una contraseña olvidada.
- El aviso de nuevos miembros solo aparece al abrir la app; no es una notificación.

## Cuentas del proyecto

Activar la verificación en dos pasos en GitHub y en Supabase.
