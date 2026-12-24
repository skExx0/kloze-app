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

## Firmar el APK

Sin configurar nada, el APK se firma con la clave de depuración de React Native, que es pública: solo sirve para probar en tu propio equipo.

Para repartirlo, la clave se pasa con dos variables de entorno:

- `KLOZE_KEYSTORE`: ruta del archivo `.p12`
- `KLOZE_KEYSTORE_PASSWORD`: su contraseña

`plugins/withReleaseSigning.js` las usa al generar el proyecto de Android.

> [!danger] La clave no va en el repositorio
> Guárdala con copia de seguridad. Si se pierde, nadie podrá actualizar sin desinstalar; si se filtra, otra persona podrá publicar versiones falsas.

Huella SHA-256 del certificado, para comprobar que un APK es auténtico:

`BE:44:00:70:65:7A:AC:BA:11:2C:F6:1C:F3:F3:51:E2:17:A1:9D:CC:33:6B:92:10:E2:16:E9:A0:D8:85:B5:C4`
