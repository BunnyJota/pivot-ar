package expo.modules.pivotar

import com.google.ar.core.Anchor.CloudAnchorState
import com.google.ar.core.Session.FeatureMapQuality
import com.google.ar.core.TrackingFailureReason
import com.google.ar.core.TrackingState
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

class Vector3Record : Record {
  @Field var x: Float = 0f

  @Field var y: Float = 0f

  @Field var z: Float = 0f
}

class TransformRecord : Record {
  @Field var position: Vector3Record? = null

  @Field var rotation: Vector3Record? = null

  @Field var scaleToMeters: Float = DEFAULT_SCALE_METERS

  companion object {
    const val DEFAULT_SCALE_METERS = 0.2f
  }
}

class HostRoomOptionsRecord : Record {
  @Field var ttlDays: Int = 1
}

class LessonStateRecord : Record {
  @Field var moduleId: String = ""

  @Field var activeStep: Int = 0

  @Field var totalSteps: Int = 0
}

class ViewNotMountedException : CodedException(
  "view-not-mounted",
  "No hay ninguna <PivotArView /> montada. La sesion de ARCore vive en la vista: montala antes de llamar a esta funcion.",
  null
)

class SessionNotReadyException : CodedException(
  "session-not-ready",
  "La sesion de ARCore no termino de arrancar. Espera el primer evento onTrackingStateChange antes de hostear o unirte.",
  null
)

class NoSurfaceFoundException(seconds: Int) : CodedException(
  "no-surface-found",
  "ARCore no encontro una superficie horizontal en $seconds segundos. Apunta a un suelo o mesa con textura y mueve el telefono despacio.",
  null
)

class AnchorNotReadyException : CodedException(
  "anchor-not-ready",
  "Primero hay que anclar el modelo en una superficie antes de cargar el objeto 3D.",
  null
)

class InvalidModelKeyException(key: String) : CodedException(
  "model-invalid-key",
  "La clave del modelo no es valida: '$key'. Usa solo letras, numeros, guion o guion bajo.",
  null
)

class ModelAssetNotFoundException(key: String, available: List<String>) : CodedException(
  "model-asset-not-found",
  if (available.isEmpty()) {
    "No se encontro el modelo 3D '$key'. El APK no contiene ningun archivo en assets/models/."
  } else {
    "No se encontro '$key.glb' en assets/models/. Modelos incluidos: ${available.joinToString(", ")}."
  },
  null
)

class ModelLoadFailedException(path: String) : CodedException(
  "model-load-failed",
  "El archivo 3D '$path' esta en el APK, pero Filament no pudo abrirlo. Verifica que sea un GLB glTF 2.0 valido.",
  null
)

class CloudAnchorFailedException(
  code: String,
  state: CloudAnchorState
) : CodedException(code, "El servicio de Cloud Anchors respondio ${state.name}.", null)

internal fun TrackingState?.toJsValue(): String = when (this) {
  TrackingState.TRACKING -> "tracking"
  TrackingState.PAUSED -> "limited"
  TrackingState.STOPPED -> "stopped"
  null -> "initializing"
}

internal fun TrackingFailureReason?.toJsValue(): String = when (this) {
  null, TrackingFailureReason.NONE -> "none"
  TrackingFailureReason.BAD_STATE -> "bad-state"
  TrackingFailureReason.INSUFFICIENT_LIGHT -> "insufficient-light"
  TrackingFailureReason.EXCESSIVE_MOTION -> "excessive-motion"
  TrackingFailureReason.INSUFFICIENT_FEATURES -> "insufficient-features"
  TrackingFailureReason.CAMERA_UNAVAILABLE -> "camera-unavailable"
}

internal fun FeatureMapQuality?.toJsValue(): String = when (this) {
  FeatureMapQuality.SUFFICIENT -> "sufficient"
  FeatureMapQuality.GOOD -> "good"
  else -> "insufficient"
}

/**
 * Se mapea por nombre en lugar de por constante: ARCore ha renombrado y
 * deprecado miembros de este enum entre versiones, y una constante que
 * desaparezca rompe la compilacion en lugar de degradarse.
 */
internal fun CloudAnchorState.toJsValue(): String = when {
  this == CloudAnchorState.NONE -> "none"
  this == CloudAnchorState.TASK_IN_PROGRESS -> "task-in-progress"
  this == CloudAnchorState.SUCCESS -> "success"
  name.contains("NOT_AUTHORIZED") -> "error-not-authorized"
  name.contains("RESOURCE_EXHAUSTED") -> "error-resource-exhausted"
  name.contains("DATASET_PROCESSING_FAILED") -> "error-dataset-processing-failed"
  name.contains("CLOUD_ID_NOT_FOUND") -> "error-cloud-id-not-found"
  name.contains("HOST_LIMIT") -> "error-host-limit-exceeded"
  name.contains("SERVICE_UNAVAILABLE") -> "error-service-unavailable"
  name.contains("SDK_VERSION") -> "error-unsupported-configuration"
  else -> "error-internal"
}
