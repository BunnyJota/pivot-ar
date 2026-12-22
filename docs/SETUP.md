# Pivot — Setup del entorno (Etapa 0)

Requisitos para compilar y probar el PoC de Cloud Anchors.

## Estado verificado en esta máquina

| Requisito | Versión detectada | Estado |
|---|---|---|
| Node.js | v24.12.0 | OK |
| npm | 11.13.0 | OK |
| JDK | OpenJDK 21.0.11 LTS | OK |
| Android SDK | `C:\Users\<usuario>\AppData\Local\Android\Sdk` | OK |
| adb | funcional | OK |
| git | 2.52.0 | OK |
| Dispositivos Android conectados | ninguno | **pendiente** |

## Gate previo: lo que hay que aportar

Estos tres puntos bloquean la prueba de campo (bloque 5). Los bloques 1 a 4 se
pueden escribir y compilar sin ellos, salvo el host/resolve real de anclas.

### 1. Google Cloud: ARCore API + API key

1. Crear o elegir un proyecto en [Google Cloud Console](https://console.cloud.google.com).
2. Habilitar la **ARCore API** en `APIs y servicios > Biblioteca`.
3. `APIs y servicios > Credenciales > Crear credenciales > Clave de API`.
4. Restringir la clave a la ARCore API.
5. Exportar la clave como variable de entorno antes de compilar:

```powershell
$env:ARCORE_API_KEY = "AIza..."
```

O bien escribirla en `.env.local` (ya está en `.gitignore`):

```
ARCORE_API_KEY=AIza...
```

**Nunca** se escribe la clave en `app.config.ts` ni en el manifest directamente.
El config plugin `plugins/withArcoreApiKey.js` la inyecta en tiempo de prebuild.

> Con autorización por API key, un Cloud Anchor vive **24 horas como máximo**.
> Es suficiente para una clase. La autorización *keyless* (hasta 365 días)
> requiere un servidor propio firmando tokens y queda para la Etapa 8.

### 2. Firebase: Realtime Database + Firestore

1. Crear un proyecto en [Firebase Console](https://console.firebase.google.com)
   (puede ser el mismo proyecto de Google Cloud del paso 1).
2. Añadir una app **Android** con el package `com.pivot.ar`.
3. Habilitar **Realtime Database** (modo de prueba para empezar).
4. Habilitar **Firestore**.
5. Descargar `google-services.json` y colocarlo en la raíz del proyecto.
   Ya está en `.gitignore`.

### 2b. Login con Google (Etapa 1)

En Firebase Console, **Authentication → Sign-in method → Google**, habilitar el
proveedor. Después hace falta el **ID de cliente web** de OAuth, que sale de
Google Cloud → *APIs y servicios* → *Credenciales* → el cliente de tipo
"Aplicación web" que Firebase crea solo.

Se pasa como variable de entorno pública, no en el código:

```powershell
$env:EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID = "1234567890-abc.apps.googleusercontent.com"
$env:EXPO_PUBLIC_ADMIN_EMAILS = "tu-correo@gmail.com"
```

O en un `.env` en la raíz (ya está en `.gitignore`):

```
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=1234567890-abc.apps.googleusercontent.com
EXPO_PUBLIC_ADMIN_EMAILS=tu-correo@gmail.com
```

`EXPO_PUBLIC_ADMIN_EMAILS` es la lista de correos que pueden abrir el panel de
subida de modelos, separados por comas. Es una restricción de interfaz: la puerta
real son las reglas de Firestore y Storage.

Además, el login con Google en Android exige registrar el **SHA-1 de la clave de
firma** en la app Android de Firebase Console. Para el build de depuración:

```powershell
keytool -list -v -keystore "$env:USERPROFILE\.android\debug.keystore" -alias androiddebugkey -storepass android -keypass android
```

Tras añadir el SHA-1 hay que **volver a descargar `google-services.json`** y
repetir el prebuild. Sin ese paso, `signIn` falla con `DEVELOPER_ERROR`.

> Sin nada de esto la app arranca igual: la entrada ofrece una sesión local y la
> Library muestra contenido de muestra. Ver `docs/UI-ETAPA-1.md`.

### 3. Dos dispositivos Android físicos

- Compatibles con ARCore: ver la
  [lista oficial de dispositivos](https://developers.google.com/ar/devices).
- Con **Google Play Services for AR** instalado (se instala solo desde Play Store
  la primera vez que se abre una app con ARCore).
- Depuración USB activada en Opciones de desarrollador.
- Ambos en la **misma red WiFi** para la prueba de salón.

El emulador de Android **no sirve**: Cloud Anchors necesita cámara real y
mapeo de puntos característicos del entorno.

Verificar que ambos se ven:

```powershell
adb devices
```

## Compilar

```powershell
npm install
npx expo prebuild --clean
npx expo run:android --device
```

`npx expo prebuild` regenera la carpeta `android/`. Cualquier edición manual
dentro de `android/` se pierde: todo cambio nativo va por config plugin.

**Expo Go no sirve en este proyecto** en ningún momento, porque el módulo
`pivot-ar` contiene código nativo propio.
