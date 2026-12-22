# kloze-app

App open source de ubicación compartida enfocada en privacidad, ahorro de batería y control total de tus datos.

## Probar en Android

Kloze usa código nativo (MapLibre), así que **no funciona en Expo Go**.

Necesitas Node 22, JDK 17 o superior, Android Studio (SDK y `ANDROID_HOME` configurado) y un teléfono con la depuración USB activada o un emulador.

```bash
npm install
```

```bash
cp .env.example .env
```

Rellena `.env` con la URL y la clave `publishable` de tu proyecto de Supabase, creado con `supabase/schema.sql`.

```bash
npm run android
```

La primera compilación tarda varios minutos. Después basta con `npm start` mientras no cambien las dependencias nativas ni `app.json`.

## Documentación

La carpeta `docs/` es un vault de Obsidian: ábrela como vault y empieza por `Inicio`.

## Licencia

AGPL-3.0
