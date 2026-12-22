# Pivot

**AR colaborativa para el aula, en español y open source.**

[English](README.en.md) · [Guía de despliegue](docs/GUIA-DESPLIEGUE.md) · [Privacidad ARCore](docs/PRIVACY-ARCORE.md) · [Contribuir](CONTRIBUTING.md)

Pivot permite que un docente ancle un objeto 3D educativo en el espacio físico del aula y que sus estudiantes lo vean en el mismo sitio, cada uno desde su teléfono Android. La idea no es AR individual sincronizada por estado: es un ancla física compartida con ARCore Cloud Anchors.

Está pensado para colegios de República Dominicana y LatAm que ya tienen teléfonos Android, sin hardware especial y sin pre-escanear el aula.

## Estado honesto del proyecto

Pivot está en etapa temprana (`0.1.0`). Hoy incluye:

- App Expo / React Native con copy en español.
- Módulo nativo Android `pivot-ar` con ARCore y SceneView.
- Biblioteca de modelos, fichas con preview 3D y visor AR individual.
- Login con Google mediante Firebase Auth, con sesión local de desarrollo cuando Firebase no está configurado.
- Panel administrativo para subir modelos GLB a Firestore + Storage.
- PoC de Cloud Anchors entre dos dispositivos y aviso de consentimiento ARCore.
- Documentación de producto, arquitectura, datos y privacidad en `docs/`.

Todavía no está cerrado:

- La prueba de campo con dos teléfonos físicos y sus métricas de resolución.
- La sala compartida completa de clase (Etapa 3).
- Un catálogo real de modelos 3D educativos; el contenido actual de muestra está marcado como muestra.
- Comunidad y escaneo QR completos.
- AR en iOS: hoy es un stub `unsupported`, no paridad fingida.
- Reglas de Firebase probadas en un proyecto real: hay borradores en `firebase/`, no desplegarlos sin leer `firebase/README.md`.

## Piloto en aulas

Pivot ya se probó en seis escuelas públicas de Santiago de los Caballeros, República Dominicana, distrito educativo 08-04, con 300 estudiantes y 12 docentes. La lección usada fue la célula eucariota, sugerida por los docentes. El Instituto Politécnico La Esperanza puede mencionarse públicamente; las demás escuelas permanecen anónimas hasta la presentación formal al Ministerio de Educación.

Los docentes reportaron una mejora importante en la identificación de la célula en exámenes posteriores. El método exacto de medición todavía debe documentarse antes de publicar un porcentaje como resultado verificado.

## Cómo funciona

1. El docente elige un modelo o módulo en Library.
2. Lo añade a Pivot y lo ancla en una superficie del aula.
3. Pivot publica el Cloud Anchor en una sala efímera de Realtime Database con un código de 6 dígitos.
4. Cada estudiante se une con el código y resuelve el mismo ancla desde su dispositivo.
5. La sala vive lo que dura la clase; con autorización por API key, el ancla caduca en 24 horas.

Firestore guarda lo persistente —usuarios, modelos y módulos— y Realtime Database lo que cambia durante la clase. El porqué está en [`docs/DATA-SCHEMA.md`](docs/DATA-SCHEMA.md).

## Requisitos

- Node.js 20 o superior recomendado y npm.
- JDK 17 o 21.
- Android SDK y un teléfono Android compatible con ARCore para probar AR real.
- Un proyecto de Firebase y una clave de ARCore API para login, catálogo compartido y Cloud Anchors.

Sin Firebase, la app arranca con sesión local y catálogo de muestra. Sin un Android físico compatible, no se puede validar Cloud Anchors: el emulador no sustituye la cámara ni el mapeo del entorno.

## Inicio rápido

```bash
npm install
cp .env.example .env.local
npm run dev
```

Completa `.env.local` y coloca tu propio `google-services.json` en la raíz si vas a usar Firebase. Nunca subas esos archivos al repositorio.

Para compilar e instalar el development build en Android:

```bash
npx expo prebuild --clean
npm run android
```

Expo Go no sirve: Pivot contiene un módulo nativo propio. La guía detallada, con troubleshooting, está en [`docs/GUIA-DESPLIEGUE.md`](docs/GUIA-DESPLIEGUE.md) y el setup de secretos en [`docs/SETUP.md`](docs/SETUP.md).

## Estructura

```text
src/app/            Rutas de Expo Router
src/components/     Componentes de interfaz
src/lib/            Auth, catálogo, salas, esquema y consentimiento
src/theme/          Tokens de diseño
modules/pivot-ar/   Módulo nativo ARCore / SceneView
plugins/            Config plugins de Expo
firebase/           Borradores de reglas de seguridad
docs/               Producto, arquitectura, privacidad y estado
```

## Privacidad

Al hostear o resolver un Cloud Anchor, ARCore envía a Google puntos característicos del entorno alrededor del ancla. No se envían imágenes, vídeo ni audio desde Pivot, pero el aviso dentro de la app es obligatorio antes del primer host y el proyecto está pensado para entornos con menores. Lee [`docs/PRIVACY-ARCORE.md`](docs/PRIVACY-ARCORE.md) antes de usarlo en un aula real.

## Roadmap

- [ ] Prueba de campo con dos teléfonos y publicación de métricas reales.
- [ ] Reglas de Firebase probadas y participante de sala ligado a la cuenta autenticada.
- [ ] Primer módulo educativo real con modelos 3D con licencia clara.
- [ ] Sala compartida completa: pasos de lección y panel del docente.
- [ ] Piloto con docentes y escuelas, con métricas comprobables.
- [ ] AR en iOS.

## Contribuir

Lee [`CONTRIBUTING.md`](CONTRIBUTING.md). Las contribuciones deben respetar los invariantes de [`AGENTS.md`](AGENTS.md): copy de la app en español, una sola superficie AR, sala efímera y nada de fingir funciones que no existen.

## Licencia

El código de Pivot se publica bajo la [licencia Apache 2.0](LICENSE). La marca Pivot / JotaLab no se transfiere con la licencia del código. Los avisos de terceros están en [`NOTICE`](NOTICE).
