---
title: Desarrollo
tags:
  - kloze/tecnico
---

# Desarrollo

Requisitos: Node 22, **JDK 17** y Android Studio con `ANDROID_HOME` configurado.

```bash
npm install
```

```bash
cp .env.example .env
```

Rellena `.env` con la URL y la clave `publishable` del panel de Supabase.

```bash
npm run android
```

```bash
npm run typecheck
```

> [!warning] No funciona en Expo Go
> MapLibre incluye código nativo. Hay que recompilar al cambiar dependencias nativas o `app.json`.

## Problemas conocidos al compilar

- `Cannot find a Java installation … languageVersion=17`: falta JDK 17; tener solo el 21 no basta.
- Los paquetes de Expo se instalan con `npx expo install`, para que coincidan con el SDK.

## Cambios en la base de datos

Aplicar cada cambio como migración y reflejarlo en `supabase/schema.sql`. Después, revisar los avisos de seguridad del panel.
