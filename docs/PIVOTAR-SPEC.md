# PivotAR — contrato de la capa de abstracción AR

Interfaz única en JavaScript para las dos plataformas. Android está implementado
sobre ARCore; iOS es un stub que lanza `unsupported` hasta la Etapa 6.

Ubicación: `modules/pivot-ar/`.

```
modules/pivot-ar/
  index.ts                       barrel: PivotAr, PivotArView, tipos
  src/PivotAr.types.ts           el contrato, fuente de verdad
  src/PivotArModule.ts           binding del módulo nativo
  src/PivotArView.tsx            componente de la superficie de cámara
  android/                       Kotlin: ARCore + SceneView 2.3.0
  ios/                           Swift: stub unsupported
```

## Decisión estructural: la sesión vive en la vista

`hostRoom` y `joinRoom` están en el módulo, pero la sesión de ARCore vive en
`<PivotArView />`. El módulo localiza la vista montada y delega.

Consecuencias que hay que respetar:

- Montar `<PivotArView />` **antes** de llamar a cualquier función. Sin vista, las
  funciones lanzan `view-not-mounted`.
- Una sola instancia a la vez. Montar dos deja la segunda como activa y la
  primera huérfana.
- Al desmontarse, la vista cancela peticiones en vuelo y suelta las anclas.

La alternativa —sesión en el módulo, vista como consumidora— obligaría a
gestionar el ciclo de vida de la cámara a mano. ARCore ya lo cuelga del ciclo de
vida de la Activity a través de SceneView.

## Superficie

```ts
import { PivotAr, PivotArView } from '@/../modules/pivot-ar';

PivotAr.isSupported(): Promise<PivotArSupport>
PivotAr.hostRoom(options: HostRoomOptions): Promise<HostRoomResult>
PivotAr.joinRoom(cloudAnchorId: string): Promise<JoinRoomResult>
PivotAr.anchorLocally(): Promise<AnchorLocallyResult>
PivotAr.placeModel(modelKey: string, transform: Transform): Promise<void>
PivotAr.syncLessonState(state: LessonState): void
PivotAr.reset(): Promise<void>
```

### `isSupported()`

No lanza nunca. Devuelve `{ supported, reason }` con `reason` en
`platform-not-implemented | arcore-not-installed | arcore-needs-update |
device-not-capable | unknown`. En Android consulta `ArCoreApk.checkAvailability`;
en iOS devuelve siempre `platform-not-implemented`.

Es la primera llamada de cualquier pantalla AR: decide si se abre la cámara o se
muestra un estado de "este dispositivo no puede".

### `hostRoom({ ttlDays })`

1. Busca un plano horizontal en seguimiento y crea un ancla local en su centro.
2. Sube el ancla a la ARCore API con `CloudAnchorNode.host`.
3. Resuelve con `{ cloudAnchorId, elapsedMs }`.

Timeout de 30 s buscando superficie; si no la encuentra lanza `no-surface-found`.

`ttlDays` se acota a `1..365`, pero **con autorización por API key el máximo real
es 1 día**. Valores mayores requieren autorización *keyless* con un servidor
propio firmando tokens, que es Etapa 8.

Antes de la primera llamada hay que haber mostrado el aviso de privacidad de
ARCore. Ver `docs/PRIVACY-ARCORE.md`.

### `joinRoom(cloudAnchorId)`

Descarga el ancla y la fija en el espacio local. Resuelve con
`{ resolved, state, elapsedMs }`. **No rechaza en caso de fallo**: devuelve
`resolved: false` con el `CloudAnchorState` que dio ARCore, porque un resolve
fallido es una situación normal (el alumno todavía no ha mirado la misma zona de
la sala) y no una excepción.

La llamada nativa no pasa por `CloudAnchorNode.resolve`: ese companion construye
el nodo antes de que la vista pueda decidir si el resultado sigue interesando. Se
usa `Session.resolveCloudAnchorAsync` y el `CloudAnchorNode` se crea solo cuando
la resolución llega bien.

### `anchorLocally()`

Ancla en una superficie horizontal del dispositivo **sin subir nada a la nube**.
Es el visor individual de la Etapa 1: sin red, sin API key y sin coste, porque no
hay petición a la ARCore API. Resuelve con `{ elapsedMs }`.

Misma búsqueda de plano y mismo timeout de 30 s que `hostRoom`, y lanza el mismo
`no-surface-found`. La diferencia está en el tipo de nodo: solo un
`CloudAnchorNode` puede hostearse, así que el ancla local se crea como
`AnchorNode` para que ninguna ruta de código pueda disparar una petición
facturable que nadie pidió.

Un ancla local y una compartida pueden coexistir en la escena; `reset()` suelta
las dos.

### `placeModel(modelKey, transform)`

`modelKey` es `'marker'` para el cubo procedural del PoC —no necesita ningún
asset— o el nombre de un `.glb` que debe existir en
`android/app/src/main/assets/models/<key>.glb`. El nativo normaliza la clave,
valida que sea segura y comprueba el listado real de assets antes de pedirle a
SceneView que lo abra. La función es asíncrona: solo resuelve cuando el modelo
ha sido instanciado en la escena y propaga el motivo concreto si falla.

En Android, los `.glb` deben empaquetarse sin compresión para que SceneView los
abra como asset binario real. El plugin `plugins/withPivotArAssets.js` aplica
esta configuración cada vez que Expo genera `android/`; no se debe editar el
directorio generado a mano.

`transform` es relativo **al ancla**, no al mundo. `scaleToMeters` es el lado del
cubo contenedor: `0.2` significa "que quepa en 20 cm".

Cuando el modelo ya esta colocado en Android, un doble toque sobre una
superficie o punto rastreado ejecuta un `hitTest` y lo mueve a un nuevo ancla
local sin cerrar la sesion. Si la sesion usa un Cloud Anchor, ese movimiento es
visual y local al dispositivo; el ancla compartida no se modifica.

### `syncLessonState(state)`

Síncrona y sin retorno. En Etapa 0 solo almacena el estado en la vista nativa: no
altera el render. Se conecta a la escena en Etapa 3. Está en el contrato desde
ahora para que la API no cambie cuando llegue.

### `reset()`

Cancela host y resolve en vuelo, desancla y limpia. Idempotente. Importante
llamarla al salir de una sala: **cada petición de host o resolve factura en
Google Cloud aunque nadie escuche ya la respuesta**.

## Eventos

Props de `<PivotArView />`, no del módulo: describen el estado de la sesión, que
es de la vista.

`arMode` recibe un único valor por sesión: `world` (sin marcador), `surface`
(superficie), `depth` (oclusión), `image` (imagen/QR), `face` (rostro) o
`merge_cube` (Merge Cube). El módulo declara el modo; el GLB no lo declara.
La vista solo monta una sesión y nunca combina modos.

Inicio expone una tarjeta por cada modo con estos nombres: `AR sin marcadores`,
`Superficie real`, `Oclusión con Depth API`, `Marcador QR`, `Face AR` y `Merge
Cube`. Todas usan el mismo modelo GLB de prueba (`cubo_de_compania.glb`) y
montan una única sesión con el modo seleccionado.

`world`, `surface` y `depth` usan planos horizontal y vertical, con anclaje
local estable. `image` carga `pivot-qr.png` como imagen aumentada y espera
tracking estable antes de crear el ancla. `face` usa Augmented Faces con la
cámara frontal. `merge_cube` queda como prueba de viabilidad del cubo físico;
el modelo GLB se puede abrir para validar la experiencia, pero no se declara
como tracking de un cubo físico hasta tener su marcador y prueba de campo.

| Prop | Payload | Cuándo |
|---|---|---|
| `arMode` | `world \| surface \| depth \| image \| face \| merge_cube` | Se fija al montar la sesión. |
| `onTrackingStateChange` | `{ state, failureReason, featureMapQuality }` | Solo al cambiar. ARCore emite ~30 fps; el nativo deduplica antes de cruzar el puente. |
| `onAnchorHosted` | `{ cloudAnchorId, elapsedMs }` | Host confirmado. Espeja la promesa, para observadores que no la lanzaron. |
| `onAnchorResolved` | `{ cloudAnchorId, elapsedMs }` | Resolve confirmado. |
| `onModelLoaded` | `{ modelKey, assetPath, source, elapsedMs }` | El GLB ya fue cargado e instanciado, o se instanció el marcador procedural. |
| `onModelRelocated` | `{ screenX, screenY }` | Modelo movido con doble toque a un punto AR valido. |
| `onError` | `{ code, message, cloudAnchorState? }` | Fallo de sesión, ancla o modelo. Para modelos: `model-invalid-key`, `model-asset-not-found` y `model-load-failed`. |

`featureMapQuality` (`insufficient | sufficient | good`) es la señal más útil de
la UI de host: con `insufficient` hay que mover el teléfono alrededor del punto
antes de hostear, o el ancla no será resoluble. Se muestrea cada 15 frames.

## Uso mínimo

```tsx
const [ready, setReady] = useState(false);

<PivotArView
  style={{ flex: 1 }}
  arMode="surface"
  onTrackingStateChange={({ nativeEvent }) =>
    setReady(nativeEvent.state === 'tracking' && nativeEvent.featureMapQuality !== 'insufficient')
  }
  onError={({ nativeEvent }) => console.warn(nativeEvent.code, nativeEvent.message)}
/>;

// con ready === true
const { cloudAnchorId } = await PivotAr.hostRoom({ ttlDays: 1 });
```

## Paridad con iOS (Etapa 6)

El stub de Swift ya declara las mismas funciones, eventos y prop. Rellenarlo
significa sustituir cuerpos, no rediseñar la API. El mapa de equivalencias:

| PivotAR | Android hoy | iOS en Etapa 6 |
|---|---|---|
| sesión | `ARSceneView` de SceneView | `ARView` de RealityKit |
| ancla local | `Plane.createAnchor` + `AnchorNode` | `ARRaycastResult` + `ARAnchor` |
| host | `CloudAnchorNode.host` | `GARSession.hostCloudAnchor` (`arcore-ios-sdk`) |
| resolve | `Session.resolveCloudAnchorAsync` | `GARSession.resolveCloudAnchor` |
| cancelación | `HostCloudAnchorFuture.cancel()` | `CloudAnchorFuture.cancel()` |

El servicio de Cloud Anchors es el mismo backend de Google en las dos
plataformas: un ancla hosteada desde Android se resuelve desde iOS. Eso es lo que
hace que la abstracción valga la pena en lugar de dos apps separadas.

## Requisitos nativos

- `minSdkVersion` 26 (ARCore pide 24; Filament sube a 26).
- SceneView fijado en **2.3.0**, la última versión compilada con Kotlin 2.0. Las
  4.x se publican con Kotlin 2.3+ y el compilador 2.1 que fija React Native 0.86
  no puede leer sus metadatos. Subir `kotlinVersion` vía `expo-build-properties`
  no sirve: solo cambia la stdlib, no el compilador, y esa mezcla rompe
  `expo-modules-core`. Revisar este tope cuando React Native suba de Kotlin.
- 2.3.0 usa la API de vista clásica (`ARSceneView` extiende `SurfaceView`), no la
  de Compose de las 4.x: el módulo no necesita el compilador de Compose.
- `com.google.android.ar.API_KEY` en el manifest, inyectada por
  `plugins/withArcoreApiKey.js` desde `ARCORE_API_KEY`.

## Calidad de cámara y tracking

La sesión Android configura ARCore para priorizar calidad de cámara y mapeo:

- `FocusMode.AUTO` para mantener foco continuo mientras el usuario escanea.
- `LightEstimationMode.ENVIRONMENTAL_HDR` para dejar disponible una estimación de
  luz más rica al render 3D.
- `UpdateMode.LATEST_CAMERA_IMAGE` para trabajar con el frame más reciente de la
  cámara.
- `PlaneFindingMode.HORIZONTAL_AND_VERTICAL` para que ARCore entienda más
  geometría del aula, aunque Pivot sigue anclando en planos horizontales.
- `DepthMode.AUTOMATIC` solo cuando el dispositivo lo soporta.
- Selección de cámara por perfil de dispositivo: en gama alta se prioriza el
  mejor config de `60 fps` disponible; en perfiles medio y básico se usa
  `30 fps`, escogiendo dentro de cada grupo la resolución más adecuada para el
  hardware.
- `hostRoom()` y `anchorLocally()` esperan a que el tracking esté estable antes
  de crear el ancla, para evitar anclajes flojos cuando el mapa visual todavía
  está arrancando.

Cuando se pide un ancla local o Cloud Anchor, el módulo elige el plano horizontal
seguido con mayor área aproximada (`extentX * extentZ`) en lugar del primer plano
detectado. Esto favorece mesas y pisos estables frente a fragmentos pequeños.
