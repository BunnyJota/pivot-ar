# Esquema de datos

Dos bases de datos, un criterio: **Realtime Database para lo que cambia durante
la clase, Firestore para lo que sobrevive a la clase.**

Hoy el catálogo sigue separado en `models` y `modules`. La idea de un `Project`
unificado aparece en los docs de producto, pero no en el esquema real todavía.

Formas en TypeScript: `src/lib/schema.ts`. Acceso: `src/lib/rooms.ts`.

## Por qué dos

No es duplicación. Un `activeStep` que el docente cambia cada pocos segundos, con
15 alumnos escuchando, son 15 lecturas facturadas por cambio en Firestore.
Realtime Database factura ancho de banda, y su latencia de propagación está en
decenas de milisegundos frente a cientos. Al revés, un catálogo de módulos que se
consulta con filtros y se pagina es exactamente lo que Firestore hace bien y
Realtime Database no hace en absoluto.

## Realtime Database — la sesión viva

```
rooms/
  {code}                        código de 6 dígitos, legible en voz alta
    code:             "482013"
    hostId:           string
    cloudAnchorId:    string | null      null hasta que el docente ancla
    moduleId:         string | null
    activeStep:       number             índice en Module.steps
    createdAt:        number             epoch ms
    anchorExpiresAt:  number | null      createdAt + 24 h con API key
    participants/
      {participantId}
        displayName:  string
        joinedAt:     number
        resolved:     boolean            ya ve el objeto en el sitio correcto
```

El código **no es un secreto**. Es un identificador efímero para una sala que
vive una clase; la seguridad viene de las reglas, no de que sea difícil de
adivinar.

`participants[].resolved` es la métrica central de la prueba de campo: cuántos de
los presentes consiguen resolver el ancla.

### Etapa 0 usa un solo campo

Solo `cloudAnchorId`: el docente hostea, publica, los alumnos leen y llaman a
`PivotAr.joinRoom`. `activeStep` ya viaja en el nodo pero no mueve nada en la
escena hasta Etapa 3. Está declarado desde ahora para no renombrar campos con
datos en producción.

### Reglas pendientes

Hay borradores en `../firebase/`, sin probar contra un proyecto real. El PoC corre en modo de prueba. Antes de un aula real:

- Solo `hostId` puede escribir `cloudAnchorId`, `activeStep` y `moduleId`.
- Un participante solo puede escribir su propio nodo bajo `participants`.
- Lectura restringida a participantes de esa sala.
- TTL de limpieza: las salas huérfanas no deben acumularse. Una Cloud Function
  programada que borre las anteriores a 24 h, alineada con la caducidad del ancla.

## Firestore — lo persistente

### `users/{uid}`

```
displayName:   string
email:         string
role:          'teacher' | 'student'
schoolId:      string | null
arcoreConsent: { acceptedAt: number, textVersion: string } | null
createdAt:     number
```

`arcoreConsent` vive aquí, no solo en el dispositivo. Un consentimiento en
`AsyncStorage` desaparece al reinstalar y no es auditable; un centro educativo va
a pedir constancia. Etapa 0 lo guarda local (`src/lib/consent.ts`) y Etapa 1 lo
migra a este campo cuando exista Google Auth. Ver `docs/PRIVACY-ARCORE.md`.

### `models/{modelId}`

```
key:          string        clave que consume PivotAr.placeModel
title:        string
storagePath:  string        ruta en Storage, no URL
format:       'glb' | 'usdz'
sizeBytes:    number
authorId:     string
authorName:   string
visibility:   'private' | 'school' | 'public'
createdAt:    number
description:  string | null
category:     string | null
vertices:     number | null
thumbnailPath: string | null
```

`storagePath` y no URL: la URL firmada se pide al descargar, así una URL filtrada
no da acceso permanente. `format` prevé que iOS quiera `.usdz` en Etapa 6; el
mismo modelo puede existir en los dos formatos como dos documentos con la misma
`key` base.

`CatalogModel` en `src/lib/catalog.ts` agrega `id`, `thumbnail` resuelto e
`isSample` para la UI. Ese último campo no vive en Firestore: solo sirve para
señalar contenido de muestra cuando no hay Firebase configurado.

### `modules/{moduleId}`

```
title:       string
subject:     string
gradeLevel:  string
authorId:    string
arMode:      'world' | 'surface' | 'depth' | 'image' | 'face' | 'merge_cube'
steps:       ModuleStep[]   orden significativo: el índice es Room.activeStep
visibility:  'private' | 'school' | 'public'
createdAt:   number
updatedAt:   number

ModuleStep:
  title:       string
  body:        string
  modelKey:    string | null    null = paso solo de texto
  transform:   { position?, rotation?, scaleToMeters? } | null
  durationSec: number | null
```

`steps` es un array embebido, no una subcolección. Una lección tiene decenas de
pasos, no miles; se leen siempre juntos y se editan como una unidad. Una
subcolección aquí serían N lecturas por lección para nada.

`transform` es relativo **al ancla compartida**, no al mundo: por eso el mismo
módulo funciona en cualquier aula.

`arMode` pertenece al módulo, no a `Model` ni a `ModuleStep`: todos los pasos y
el mismo GLB usan una única sesión de seguimiento. `world`, `surface` y `depth`
usan la sesión de planos; `image` usa la imagen QR registrada en ARCore; `face`
usa Augmented Faces con la cámara frontal. `merge_cube` queda como evaluación
de viabilidad del cubo físico hasta contar con su marcador y prueba de campo.

## Versión de `@react-native-firebase`

Fijado a **`^26.3.2`**. El mínimo tolerable es `23.8.4`: las versiones `23.8.0` a
`23.8.3` tienen una regresión en la que los listeners `onValue` de Realtime
Database no disparan, que es exactamente el mecanismo del que depende el reparto
del `cloudAnchorId`.

Se usa la API modular (`getDatabase`, `ref`, `onValue`), no la de espacios de
nombres: en la versión 26 la segunda está en retirada.
