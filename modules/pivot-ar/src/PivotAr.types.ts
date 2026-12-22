import type { StyleProp, ViewStyle } from 'react-native';

/** Metros. Sistema de coordenadas de ARCore: Y hacia arriba, diestro. */
export type Vector3 = { x: number; y: number; z: number };

/** Modo de seguimiento solicitado por el modulo activo. */
export type PivotArMode = 'world' | 'surface' | 'depth' | 'image' | 'face' | 'merge_cube';

/** Grados de Euler, no radianes: es lo que consume SceneView. */
export type EulerDegrees = Vector3;

export type Transform = {
  /** Desplazamiento respecto al ancla, no respecto al mundo. */
  position?: Vector3;
  rotation?: EulerDegrees;
  /** Lado del cubo contenedor en metros. 0.3 = el modelo cabe en 30 cm. */
  scaleToMeters?: number;
};

export type PivotArUnsupportedReason =
  | 'platform-not-implemented'
  | 'arcore-not-installed'
  | 'arcore-needs-update'
  | 'device-not-capable'
  | 'unknown';

export type PivotArSupport = {
  supported: boolean;
  reason?: PivotArUnsupportedReason;
};

/**
 * Estado de seguimiento derivado de `Camera.getTrackingState` mas
 * `TrackingFailureReason` de ARCore.
 */
export type ArTrackingState = 'initializing' | 'tracking' | 'limited' | 'stopped';

export type ArTrackingFailureReason =
  | 'none'
  | 'bad-state'
  | 'insufficient-light'
  | 'excessive-motion'
  | 'insufficient-features'
  | 'camera-unavailable';

/**
 * Estimacion de ARCore sobre si el entorno visto hasta ahora alcanza para hostear
 * un ancla resoluble. Con `insufficient` hay que mover el telefono alrededor del
 * punto antes de hostear.
 */
export type FeatureMapQuality = 'insufficient' | 'sufficient' | 'good';

/** Espejo de `Anchor.CloudAnchorState` de ARCore. */
export type CloudAnchorState =
  | 'none'
  | 'task-in-progress'
  | 'success'
  | 'error-internal'
  | 'error-not-authorized'
  | 'error-resource-exhausted'
  | 'error-dataset-processing-failed'
  | 'error-cloud-id-not-found'
  | 'error-host-limit-exceeded'
  | 'error-service-unavailable'
  | 'error-unsupported-configuration';

export type LessonState = {
  moduleId: string;
  activeStep: number;
  totalSteps: number;
};

export type HostRoomOptions = {
  /**
   * Vida del ancla en el servidor, 1 a 365 dias. Con autorizacion por API key
   * el maximo real es 1: ARCore rechaza valores mayores. Ver docs/SETUP.md.
   */
  ttlDays?: number;
};

export type HostRoomResult = {
  cloudAnchorId: string;
  /** Milisegundos desde la peticion hasta que el servidor confirmo. */
  elapsedMs: number;
};

export type JoinRoomResult = {
  resolved: boolean;
  state: CloudAnchorState;
  elapsedMs: number;
};

export type AnchorLocallyResult = {
  /** Milisegundos buscando superficie hasta anclar. No hay ida y vuelta de red. */
  elapsedMs: number;
};

export type PivotArErrorCode =
  | 'view-not-mounted'
  | 'session-not-ready'
  | 'no-surface-found'
  | 'host-failed'
  | 'resolve-failed'
  | 'session-failed'
  | 'anchor-not-ready'
  | 'model-invalid-key'
  | 'model-asset-not-found'
  | 'model-load-failed'
  | 'unsupported';

export type TrackingStateChangeEvent = {
  state: ArTrackingState;
  failureReason: ArTrackingFailureReason;
  featureMapQuality: FeatureMapQuality;
};

export type AnchorHostedEvent = {
  cloudAnchorId: string;
  elapsedMs: number;
};

export type AnchorResolvedEvent = {
  cloudAnchorId: string;
  elapsedMs: number;
};

export type ModelRelocatedEvent = {
  screenX: number;
  screenY: number;
};

export type ModelLoadedEvent = {
  modelKey: string;
  assetPath: string;
  source: 'bundled' | 'procedural';
  elapsedMs: number;
};

export type PivotArErrorEvent = {
  code: PivotArErrorCode;
  message: string;
  /** Presente cuando el fallo viene del servicio de Cloud Anchors. */
  cloudAnchorState?: CloudAnchorState;
};

export type PivotArViewProps = {
  style?: StyleProp<ViewStyle>;
  /** Un solo modo por sesion. Por defecto, colocacion sobre superficie. */
  arMode?: PivotArMode;
  /**
   * Dibuja la retícula de planos detectados. Util durante el PoC para saber si
   * ARCore ya entendio la superficie; se apaga en produccion.
   */
  planeRenderer?: boolean;
  onTrackingStateChange?: (event: { nativeEvent: TrackingStateChangeEvent }) => void;
  onAnchorHosted?: (event: { nativeEvent: AnchorHostedEvent }) => void;
  onAnchorResolved?: (event: { nativeEvent: AnchorResolvedEvent }) => void;
  /** Se emite cuando un doble toque mueve el modelo a otro punto AR valido. */
  onModelRelocated?: (event: { nativeEvent: ModelRelocatedEvent }) => void;
  /** Se emite solo despues de que Filament creo la instancia renderizable. */
  onModelLoaded?: (event: { nativeEvent: ModelLoadedEvent }) => void;
  onError?: (event: { nativeEvent: PivotArErrorEvent }) => void;
};
