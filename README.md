# kloze-app

App open source de ubicación compartida enfocada en privacidad, ahorro de batería y control total de tus datos.

## Probar en Android

Kloze usa código nativo (MapLibre), así que **no funciona en Expo Go**.

Necesitas Node 22, JDK 17 o superior, Android Studio (SDK y `ANDROID_HOME` configurado) y un teléfono con la depuración USB activada o un emulador.

```bash
npm install
```

```bash
npm run android
```

La primera compilación tarda varios minutos. Después basta con `npm start` mientras no cambien las dependencias nativas ni `app.json`.

## Licencia

AGPL-3.0
