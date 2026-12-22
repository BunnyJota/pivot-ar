package expo.modules.pivotar

import android.annotation.SuppressLint
import android.app.ActivityManager
import android.content.Context
import android.graphics.BitmapFactory
import android.util.Log
import android.view.GestureDetector
import android.view.MotionEvent
import androidx.activity.ComponentActivity
import com.google.ar.core.AugmentedFace
import com.google.ar.core.AugmentedImage
import com.google.ar.core.Config
import com.google.ar.core.CameraConfig
import com.google.ar.core.CameraConfigFilter
import com.google.ar.core.AugmentedImageDatabase
import com.google.ar.core.Frame
import com.google.ar.core.Plane
import com.google.ar.core.ResolveCloudAnchorFuture
import com.google.ar.core.Session
import com.google.ar.core.TrackingState
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.viewevent.EventDispatcher
import expo.modules.kotlin.viewevent.ViewEventCallback
import expo.modules.kotlin.views.ExpoView
import io.github.sceneview.ar.ARSceneView
import io.github.sceneview.ar.arcore.getUpdatedPlanes
import io.github.sceneview.ar.node.AnchorNode
import io.github.sceneview.ar.node.CloudAnchorNode
import io.github.sceneview.math.Position
import io.github.sceneview.math.Rotation
import io.github.sceneview.math.Size
import io.github.sceneview.node.CubeNode
import io.github.sceneview.node.ModelNode
import io.github.sceneview.node.Node
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.suspendCancellableCoroutine
import java.util.EnumSet
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException

/** Clave que dibuja el cubo primitivo del PoC en lugar de cargar un .glb. */
private const val PRIMITIVE_MARKER_KEY = "marker"

/** `#8AFF3E`, el acento de marca de DESIGN-GUIDELINES.md. */
private const val MARKER_COLOR = 0xFF8AFF3E.toInt()

private const val ANCHOR_SEARCH_TIMEOUT_MS = 30_000L
private const val POLL_INTERVAL_MS = 100L

private const val QR_IMAGE_NAME = "pivot-qr"
private const val QR_IMAGE_PHYSICAL_WIDTH_METERS = 0.16f

/** Cuadros consecutivos con tracking bueno antes de dejar anclar. */
private const val STABLE_TRACKING_FRAMES = 8

/** Un muestreo cada 15 frames: estimar la calidad del mapa no es gratis. */
private const val QUALITY_SAMPLE_EVERY_FRAMES = 15
private const val TAG = "PivotArView"

/** Que tipo de ancla esta esperando `onFrame` a que ARCore encuentre una superficie. */
internal enum class PendingAnchor { NONE, CLOUD, LOCAL }

private enum class DeviceProfile { HIGH, MID, BASIC }

internal data class ModelPlacement(
  val key: String = PRIMITIVE_MARKER_KEY,
  val position: Position = Position(0f, 0f, 0f),
  val rotation: Rotation = Rotation(0f, 0f, 0f),
  val scaleToMeters: Float = TransformRecord.DEFAULT_SCALE_METERS
)

/**
 * Superficie AR de Pivot. Contiene la sesion de ARCore; el modulo solo delega
 * aqui. Solo hay una instancia activa: [requireCurrent] devuelve la ultima montada.
 */
@SuppressLint("ViewConstructor")
class PivotArView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {

  private val onTrackingStateChange: ViewEventCallback<Map<String, Any>> by EventDispatcher()
  private val onAnchorHosted: ViewEventCallback<Map<String, Any>> by EventDispatcher()
  private val onAnchorResolved: ViewEventCallback<Map<String, Any>> by EventDispatcher()
  private val onModelRelocated: ViewEventCallback<Map<String, Any>> by EventDispatcher()
  private val onModelLoaded: ViewEventCallback<Map<String, Any>> by EventDispatcher()
  private val onError: ViewEventCallback<Map<String, Any>> by EventDispatcher()

  // React Native no mide los hijos de una ExpoView por si mismo; sin esto la
  // SurfaceView de SceneView queda con tamano cero y la camara no se ve.
  override val shouldUseAndroidLayout = true

  private val sceneView: ARSceneView
  private val deviceProfile = detectDeviceProfile(context)

  var planeRenderer: Boolean
    get() = sceneView.planeRenderer.isEnabled
    set(value) {
      sceneView.planeRenderer.isEnabled = value
    }

  /** Metadata for the active session; feature-specific configuration lands per phase. */
  var arMode: String = "surface"

  // Todo el estado mutable se toca solo en el hilo principal: onSessionUpdated
  // llega del Choreographer y los callbacks de Cloud Anchors se invocan durante
  // session.update(), en ese mismo hilo.
  private var session: Session? = null
  private var hostNode: CloudAnchorNode? = null
  private var resolvedNode: CloudAnchorNode? = null
  private var localNode: AnchorNode? = null
  private var resolveFuture: ResolveCloudAnchorFuture? = null
  private var pendingAnchor = PendingAnchor.NONE
  private var pendingImageAnchorFrames = 0
  private var pendingFaceAnchorFrames = 0
  private var placement = ModelPlacement()
  private var hasPlacedModel = false
  private var stableTrackingFrames = 0
  private val viewScope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
  private var modelLoadJob: Job? = null

  /**
   * Etapa 0 lo guarda sin usarlo en la escena. La sincronizacion de pasos entra
   * en Etapa 3; el contrato se fija ya para no cambiar la API despues.
   */
  @Volatile
  var lessonState: LessonStateRecord? = null
    private set

  private var lastQuality = "insufficient"
  private var framesSinceQualitySample = QUALITY_SAMPLE_EVERY_FRAMES
  private var lastTrackingPayload: Map<String, Any>? = null

  init {
    current = this

    // react-native-screens destruye el ciclo de vida de su fragmento en cada
    // cambio de pantalla; la sesion se ancla a la Activity para sobrevivirlo.
    val activity = appContext.currentActivity as? ComponentActivity
    sceneView = ARSceneView(
      context = context,
      sharedActivity = activity,
      sharedLifecycle = activity?.lifecycle,
      sessionCameraConfig = ::selectCameraConfig,
      sessionConfiguration = { session, config ->
        config.cloudAnchorMode = Config.CloudAnchorMode.ENABLED
        config.planeFindingMode = if (arMode == "image" || arMode == "face") {
          Config.PlaneFindingMode.DISABLED
        } else {
          Config.PlaneFindingMode.HORIZONTAL_AND_VERTICAL
        }
        config.augmentedFaceMode = if (arMode == "face") {
          Config.AugmentedFaceMode.MESH3D
        } else {
          Config.AugmentedFaceMode.DISABLED
        }
        config.focusMode = Config.FocusMode.AUTO
        config.lightEstimationMode = Config.LightEstimationMode.ENVIRONMENTAL_HDR
        config.updateMode = Config.UpdateMode.LATEST_CAMERA_IMAGE
        if (session.isDepthModeSupported(Config.DepthMode.AUTOMATIC)) {
          config.depthMode = Config.DepthMode.AUTOMATIC
        }
        if (arMode == "image") {
          configureQrDatabase(session, config)
        }
      },
      onSessionCreated = { session = it },
      onSessionFailed = { emitError("session-failed", it.message ?: it.toString()) }
    ).apply {
      layoutParams = LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT)
      onSessionUpdated = ::onFrame
    }
    val doubleTapDetector = GestureDetector(
      context,
      object : GestureDetector.SimpleOnGestureListener() {
        override fun onDown(event: MotionEvent): Boolean = true

        override fun onDoubleTap(event: MotionEvent): Boolean {
          relocateModelAt(event.x, event.y)
          return true
        }
      }
    )
    // SceneView ya renderiza la camara, pero no convierte un doble toque en un
    // punto AR. Consumimos el gesto aqui para que los overlays JS no interfieran.
    sceneView.setOnTouchListener { _, event ->
      doubleTapDetector.onTouchEvent(event)
      true
    }
    addView(sceneView)
  }

  private fun onFrame(session: Session, frame: Frame) {
    val camera = frame.camera

    if (pendingAnchor != PendingAnchor.NONE) {
      val shouldResampleQuality = framesSinceQualitySample++ >= QUALITY_SAMPLE_EVERY_FRAMES
      if (shouldResampleQuality) {
        framesSinceQualitySample = 0
      }
      if (shouldResampleQuality || lastQuality == "insufficient") {
        lastQuality = runCatching {
          session.estimateFeatureMapQualityForHosting(camera.pose)
        }.getOrNull().toJsValue()
      }
    } else if (framesSinceQualitySample++ >= QUALITY_SAMPLE_EVERY_FRAMES) {
      framesSinceQualitySample = 0
      lastQuality = runCatching {
        session.estimateFeatureMapQualityForHosting(camera.pose)
      }.getOrNull().toJsValue()
    }

    // Feature-map quality is required to host Cloud Anchors, but it is not a
    // prerequisite for a local anchor. Requiring it here could block local
    // placement forever on devices that report no hosting quality estimate.
    val trackingIsSolid = camera.trackingState == TrackingState.TRACKING &&
      (pendingAnchor != PendingAnchor.CLOUD || lastQuality != "insufficient")
    stableTrackingFrames = if (trackingIsSolid) stableTrackingFrames + 1 else 0

    if (arMode == "image") {
      handleImageTracking(frame)
      emitTrackingState(camera)
      return
    }

    if (arMode == "face") {
      handleFaceTracking(frame)
      emitTrackingState(camera)
      return
    }

    if (pendingAnchor != PendingAnchor.NONE) {
      if (stableTrackingFrames >= STABLE_TRACKING_FRAMES) {
        frame.getUpdatedPlanes()
          .filter {
            it.trackingState == TrackingState.TRACKING &&
              (it.type == Plane.Type.HORIZONTAL_UPWARD_FACING ||
                it.type == Plane.Type.VERTICAL)
          }
          .maxByOrNull { it.extentX * it.extentZ }
          ?.let { plane ->
            runCatching { plane.createAnchor(plane.centerPose) }.onSuccess { anchor ->
              val mode = pendingAnchor
              pendingAnchor = PendingAnchor.NONE
              stableTrackingFrames = 0

              // La distincion no es cosmetica: solo un CloudAnchorNode puede
              // hostearse, y crear uno cuando nadie va a hostear deja abierta la
              // puerta a una peticion facturable que nadie pidio.
              val node = if (mode == PendingAnchor.CLOUD) {
                CloudAnchorNode(sceneView.engine, anchor).also { hostNode = it }
              } else {
                AnchorNode(sceneView.engine, anchor).also { localNode = it }
              }
              addInitialContent(node)
              sceneView.addChildNode(node)
            }
          }
      }
    }

    emitTrackingState(camera)
  }

  /**
   * Contenido colgado del ancla. En Etapa 0 la clave por defecto dibuja un cubo
   * procedural: valida la posicion compartida sin necesitar ningun asset binario.
   */
  private fun addInitialContent(anchorNode: Node) {
    // El cubo es solo una señal inmediata de que ARCore creo el ancla. El GLB se
    // carga aparte para no bloquear el hilo de render y para poder informar si
    // el asset esta en el APK pero Filament no logra instanciarlo.
    anchorNode.addChildNode(buildDiagnosticCubeNode())
    if (hasPlacedModel && placement.key != PRIMITIVE_MARKER_KEY) {
      val requestedPlacement = placement
      viewScope.launch {
        runCatching { replaceModelOnAnchor(anchorNode, requestedPlacement) }
          .onFailure { cause -> emitModelError(cause) }
      }
    }
  }

  private fun buildDiagnosticCubeNode(requestedPlacement: ModelPlacement = placement): Node {
    val side = requestedPlacement.scaleToMeters
    return CubeNode(
      engine = sceneView.engine,
      size = Size(side, side, side),
      // Apoyado sobre el plano, no hundido hasta la mitad.
      center = Position(0f, side / 2f, 0f),
      materialInstance = sceneView.materialLoader.createColorInstance(MARKER_COLOR)
    ).apply {
      position = requestedPlacement.position
      rotation = requestedPlacement.rotation
    }
  }

  private fun emitTrackingState(camera: com.google.ar.core.Camera) {
    val payload = mapOf<String, Any>(
      "state" to camera.trackingState.toJsValue(),
      "failureReason" to camera.trackingFailureReason.toJsValue(),
      "featureMapQuality" to lastQuality
    )

    // ARCore llama esto ~30 veces por segundo. Solo cruza el puente lo que cambia.
    if (payload != lastTrackingPayload) {
      lastTrackingPayload = payload
      onTrackingStateChange(payload)
    }
  }

  private fun emitError(code: String, message: String, cloudAnchorState: String? = null) {
    onError(
      buildMap {
        put("code", code)
        put("message", message)
        cloudAnchorState?.let { put("cloudAnchorState", it) }
      }
    )
  }

  //region API que consume el modulo

  suspend fun hostRoom(ttlDays: Int): Map<String, Any> {
    val activeSession = session ?: throw SessionNotReadyException()

    pendingAnchor = PendingAnchor.CLOUD
    stableTrackingFrames = 0
    framesSinceQualitySample = QUALITY_SAMPLE_EVERY_FRAMES
    val node = awaitAnchor { hostNode } ?: run {
      pendingAnchor = PendingAnchor.NONE
      throw NoSurfaceFoundException((ANCHOR_SEARCH_TIMEOUT_MS / 1000).toInt())
    }

    val startedAt = System.currentTimeMillis()
    return suspendCancellableCoroutine { continuation ->
      node.host(activeSession, ttlDays) { cloudAnchorId, state ->
        val elapsedMs = (System.currentTimeMillis() - startedAt).toInt()
        if (cloudAnchorId != null && !state.isError) {
          val payload = mapOf<String, Any>(
            "cloudAnchorId" to cloudAnchorId,
            "elapsedMs" to elapsedMs
          )
          onAnchorHosted(payload)
          continuation.resume(payload)
        } else {
          emitError("host-failed", "No se pudo hostear el ancla.", state.toJsValue())
          continuation.resumeWith(
            Result.failure(CloudAnchorFailedException("host-failed", state))
          )
        }
      }
      // Hostear factura en Google Cloud aunque nadie escuche ya la respuesta.
      continuation.invokeOnCancellation { node.cancelHost() }
    }
  }

  suspend fun joinRoom(cloudAnchorId: String): Map<String, Any> {
    val activeSession = session ?: throw SessionNotReadyException()
    val startedAt = System.currentTimeMillis()

    return suspendCancellableCoroutine { continuation ->
      // Se llama a ARCore directamente en lugar de CloudAnchorNode.resolve: ese
      // companion construye el nodo antes de que podamos decidir si el resultado
      // sigue interesando, y aqui el nodo solo se crea si la resolucion llega.
      val future = activeSession.resolveCloudAnchorAsync(cloudAnchorId) { anchor, state ->
        resolveFuture = null
        val elapsedMs = (System.currentTimeMillis() - startedAt).toInt()
        if (anchor != null && !state.isError) {
          resolvedNode?.let { sceneView.removeChildNode(it); it.destroy() }
          resolvedNode = CloudAnchorNode(sceneView.engine, anchor, cloudAnchorId).also { node ->
            addInitialContent(node)
            sceneView.addChildNode(node)
          }
          onAnchorResolved(
            mapOf<String, Any>(
              "cloudAnchorId" to cloudAnchorId,
              "elapsedMs" to elapsedMs
            )
          )
          continuation.resume(
            mapOf<String, Any>(
              "resolved" to true,
              "state" to state.toJsValue(),
              "elapsedMs" to elapsedMs
            )
          )
        } else {
          emitError("resolve-failed", "No se pudo resolver el ancla.", state.toJsValue())
          continuation.resume(
            mapOf<String, Any>(
              "resolved" to false,
              "state" to state.toJsValue(),
              "elapsedMs" to elapsedMs
            )
          )
        }
      }
      resolveFuture = future
      continuation.invokeOnCancellation {
        future.cancel()
        resolveFuture = null
      }
    }
  }

  /**
   * Ancla el modelo en una superficie del dispositivo sin subir nada a la nube. Es
   * el visor individual de la Etapa 1: misma busqueda de plano que `hostRoom`,
   * pero sin peticion a la ARCore API, asi que funciona sin red y sin facturar.
   */
  suspend fun anchorLocally(): Map<String, Any> {
    session ?: throw SessionNotReadyException()

    val startedAt = System.currentTimeMillis()
    pendingAnchor = PendingAnchor.LOCAL
    stableTrackingFrames = 0
    framesSinceQualitySample = QUALITY_SAMPLE_EVERY_FRAMES
    awaitAnchor { localNode } ?: run {
      pendingAnchor = PendingAnchor.NONE
      throw NoSurfaceFoundException((ANCHOR_SEARCH_TIMEOUT_MS / 1000).toInt())
    }

    return mapOf("elapsedMs" to (System.currentTimeMillis() - startedAt).toInt())
  }

  suspend fun placeModel(key: String, transform: TransformRecord) {
    val anchorNode = activeAnchorNode() ?: throw AnchorNotReadyException()
    val requestedPlacement = ModelPlacement(
      key = key,
      position = transform.position?.let { Position(it.x, it.y, it.z) } ?: Position(0f, 0f, 0f),
      rotation = transform.rotation?.let { Rotation(it.x, it.y, it.z) } ?: Rotation(0f, 0f, 0f),
      scaleToMeters = transform.scaleToMeters.coerceIn(0.01f, 10f)
    )
    modelLoadJob?.cancel()
    try {
      replaceModelOnAnchor(anchorNode, requestedPlacement)
      placement = requestedPlacement
      hasPlacedModel = true
      onModelLoaded(
        mapOf<String, Any>(
          "modelKey" to requestedPlacement.key,
          "assetPath" to if (requestedPlacement.key == PRIMITIVE_MARKER_KEY) {
            "procedural://marker"
          } else {
            bundledModelAssetPath(requestedPlacement.key)
          },
          "source" to if (requestedPlacement.key == PRIMITIVE_MARKER_KEY) "procedural" else "bundled",
          "elapsedMs" to 0
        )
      )
    } catch (cause: Throwable) {
      emitModelError(cause)
      throw cause
    }
  }

  private suspend fun replaceModelOnAnchor(anchorNode: Node, requestedPlacement: ModelPlacement) {
    val modelNode = if (requestedPlacement.key == PRIMITIVE_MARKER_KEY) {
      buildDiagnosticCubeNode(requestedPlacement)
    } else {
      val assetPath = bundledModelAssetPath(requestedPlacement.key)
      val startedAt = System.currentTimeMillis()
      val instance = loadModelInstance(assetPath)
      Log.d(TAG, "GLB instanciado: $assetPath en ${System.currentTimeMillis() - startedAt} ms")
      ModelNode(
        modelInstance = instance,
        scaleToUnits = requestedPlacement.scaleToMeters,
        centerOrigin = Position(0f, -1f, 0f)
      ).apply {
        position = requestedPlacement.position
        rotation = requestedPlacement.rotation
      }
    }

    if (activeAnchorNode() !== anchorNode) {
      modelNode.destroy()
      return
    }
    clearModelChildren(anchorNode)
    anchorNode.addChildNode(modelNode)
  }

  private fun bundledModelAssetPath(rawKey: String): String {
    val key = rawKey.trim()
      .removePrefix("models/")
      .replace(Regex("(?i)\\.glb$"), "")
    if (key.isEmpty() || !key.matches(Regex("[A-Za-z0-9_-]+"))) {
      throw InvalidModelKeyException(rawKey)
    }

    val fileName = "$key.glb"
    val available = context.assets.list("models").orEmpty().toList()
    if (fileName !in available) {
      throw ModelAssetNotFoundException(key, available)
    }
    return "models/$fileName"
  }

  private suspend fun loadModelInstance(assetPath: String): com.google.android.filament.gltfio.FilamentInstance =
    suspendCancellableCoroutine { continuation ->
      var scheduledJob: Job? = null
      scheduledJob = sceneView.modelLoader.loadModelInstanceAsync(assetPath) { instance ->
        // SceneView hace la lectura en IO; la instancia y el nodo Filament deben
        // terminar de construirse en el hilo de render de la vista.
        sceneView.post {
          if (!continuation.isActive) return@post
          if (instance == null) {
            continuation.resumeWithException(ModelLoadFailedException(assetPath))
          } else {
            continuation.resume(instance)
          }
          if (modelLoadJob === scheduledJob) modelLoadJob = null
        }
      }
      modelLoadJob = scheduledJob
      continuation.invokeOnCancellation {
        scheduledJob?.cancel()
        if (modelLoadJob === scheduledJob) modelLoadJob = null
      }
    }

  private fun emitModelError(cause: Throwable) {
    val code = when (cause) {
      is InvalidModelKeyException -> "model-invalid-key"
      is ModelAssetNotFoundException -> "model-asset-not-found"
      is ModelLoadFailedException -> "model-load-failed"
      is AnchorNotReadyException -> "anchor-not-ready"
      else -> "model-load-failed"
    }
    emitError(code, cause.message ?: "No se pudo instanciar el modelo 3D.")
  }

  /** Mueve el modelo a una superficie o punto rastreado con doble toque. */
  private fun relocateModelAt(x: Float, y: Float) {
    if (!hasPlacedModel || arMode == "image" || arMode == "face") {
      return
    }

    val frame = sceneView.frame ?: return
    if (frame.camera.trackingState != TrackingState.TRACKING) {
      return
    }

    val hit = frame.hitTest(x, y).firstOrNull { result ->
      val trackable = result.trackable
      trackable.trackingState == TrackingState.TRACKING &&
        (trackable !is Plane || trackable.isPoseInPolygon(result.hitPose))
    } ?: return

    val anchor = runCatching { hit.createAnchor() }.getOrNull() ?: return
    val previousLocalNode = localNode

    // Un ancla compartida conserva su vida para host/resolve; el movimiento
    // interactivo es local y no cambia el contrato de Cloud Anchors.
    listOfNotNull(hostNode, resolvedNode).forEach(::clearModelChildren)
    previousLocalNode?.let { node ->
      sceneView.removeChildNode(node)
      node.destroy()
    }

    localNode = AnchorNode(sceneView.engine, anchor).also { node ->
      addInitialContent(node)
      sceneView.addChildNode(node)
    }
    onModelRelocated(mapOf("screenX" to x, "screenY" to y))
  }

  private fun activeAnchorNode(): Node? = localNode ?: resolvedNode ?: hostNode

  private fun clearModelChildren(anchorNode: Node) {
    anchorNode.childNodes.toList().forEach { child ->
      anchorNode.removeChildNode(child)
      child.destroy()
    }
  }

  fun syncLessonState(state: LessonStateRecord) {
    lessonState = state
  }

  fun reset() {
    pendingAnchor = PendingAnchor.NONE
    pendingImageAnchorFrames = 0
    pendingFaceAnchorFrames = 0
    resolveFuture?.cancel()
    resolveFuture = null
    stableTrackingFrames = 0
    framesSinceQualitySample = QUALITY_SAMPLE_EVERY_FRAMES
    lastQuality = "insufficient"
    hasPlacedModel = false
    hostNode?.let { node ->
      node.cancelHost()
      sceneView.removeChildNode(node)
      // AnchorNode.destroy tambien hace detach del Anchor de ARCore.
      node.destroy()
    }
    hostNode = null
    resolvedNode?.let { node ->
      sceneView.removeChildNode(node)
      node.destroy()
    }
    resolvedNode = null
    localNode?.let { node ->
      sceneView.removeChildNode(node)
      node.destroy()
    }
    localNode = null
    lastTrackingPayload = null
  }

  fun release() {
    reset()
    modelLoadJob?.cancel()
    viewScope.cancel()
    session = null
    if (current === this) {
      current = null
    }
  }

  //endregion

  private suspend fun <T : Node> awaitAnchor(read: () -> T?): T? {
    // Sondeo en lugar de callback: el nodo lo crea onFrame cuando ARCore reporta
    // el primer plano horizontal, y no existe un hook de "nodo insertado".
    val deadline = System.currentTimeMillis() + ANCHOR_SEARCH_TIMEOUT_MS
    while (System.currentTimeMillis() < deadline) {
      read()?.let { return it }
      delay(POLL_INTERVAL_MS)
    }
    return null
  }

  companion object {
    @Volatile
    private var current: PivotArView? = null

    fun requireCurrent(): PivotArView = current ?: throw ViewNotMountedException()
  }

  private fun handleImageTracking(frame: Frame) {
    if (localNode != null || hostNode != null || resolvedNode != null) {
      return
    }

    val trackedImage = frame.getUpdatedTrackables(AugmentedImage::class.java)
      .firstOrNull { image ->
        image.trackingState == TrackingState.TRACKING &&
          image.name == QR_IMAGE_NAME
      }

    if (trackedImage != null) {
      pendingImageAnchorFrames++
      if (pendingImageAnchorFrames >= STABLE_TRACKING_FRAMES) {
        runCatching { trackedImage.createAnchor(trackedImage.centerPose) }.onSuccess { anchor ->
          pendingImageAnchorFrames = 0
          localNode = AnchorNode(sceneView.engine, anchor).also { node ->
            addInitialContent(node)
            sceneView.addChildNode(node)
          }
        }
      }
    } else {
      pendingImageAnchorFrames = 0
    }
  }

  private fun handleFaceTracking(frame: Frame) {
    if (localNode != null || hostNode != null || resolvedNode != null) {
      return
    }

    val trackedFace = frame.getUpdatedTrackables(AugmentedFace::class.java)
      .firstOrNull { face -> face.trackingState == TrackingState.TRACKING }

    if (trackedFace != null) {
      pendingFaceAnchorFrames++
      if (pendingFaceAnchorFrames >= STABLE_TRACKING_FRAMES) {
        runCatching { trackedFace.createAnchor(trackedFace.centerPose) }.onSuccess { anchor ->
          pendingFaceAnchorFrames = 0
          localNode = AnchorNode(sceneView.engine, anchor).also { node ->
            addInitialContent(node)
            sceneView.addChildNode(node)
          }
        }
      }
    } else {
      pendingFaceAnchorFrames = 0
    }
  }

  private fun configureQrDatabase(session: Session, config: Config) {
    runCatching {
      context.assets.open("images/pivot-qr.png").use { stream ->
        val bitmap = BitmapFactory.decodeStream(stream)
          ?: throw IllegalStateException("No se pudo leer pivot-qr.png")
        val database = AugmentedImageDatabase(session)
        database.addImage(QR_IMAGE_NAME, bitmap, QR_IMAGE_PHYSICAL_WIDTH_METERS)
        config.augmentedImageDatabase = database
      }
    }.onFailure { cause ->
      emitError("image-db-failed", cause.message ?: "No se pudo cargar el QR.")
    }
  }

  private fun selectCameraConfig(session: Session): CameraConfig {
    val targetFps = if (deviceProfile == DeviceProfile.HIGH) {
      CameraConfig.TargetFps.TARGET_FPS_60
    } else {
      CameraConfig.TargetFps.TARGET_FPS_30
    }

    val facing = if (arMode == "face") {
      CameraConfig.FacingDirection.FRONT
    } else {
      CameraConfig.FacingDirection.BACK
    }
    val preferred = bestSupportedCameraConfig(session, targetFps, deviceProfile, facing)
    if (preferred != null) {
      return preferred
    }

    val fallbackFps = if (targetFps == CameraConfig.TargetFps.TARGET_FPS_60) {
      CameraConfig.TargetFps.TARGET_FPS_30
    } else {
      CameraConfig.TargetFps.TARGET_FPS_60
    }
    return bestSupportedCameraConfig(session, fallbackFps, deviceProfile, facing)
      ?: session.getSupportedCameraConfigs(
        CameraConfigFilter(session).apply {
          setFacingDirection(facing)
        }
      ).first()
  }

  private fun bestSupportedCameraConfig(
    session: Session,
    fps: CameraConfig.TargetFps,
    profile: DeviceProfile,
    facing: CameraConfig.FacingDirection
  ): CameraConfig? {
    val filter = CameraConfigFilter(session).apply {
      setFacingDirection(facing)
      setTargetFps(EnumSet.of(fps))
    }
    val configs = session.getSupportedCameraConfigs(filter)
    if (configs.isEmpty()) {
      return null
    }

    val ordered = configs.sortedWith(compareBy { it.imageSize.width.toLong() * it.imageSize.height.toLong() })
    return when (profile) {
      DeviceProfile.HIGH -> ordered.last()
      DeviceProfile.MID -> ordered[ordered.size / 2]
      DeviceProfile.BASIC -> ordered.first()
    }
  }

  private fun detectDeviceProfile(context: Context): DeviceProfile {
    val activityManager = context.getSystemService(Context.ACTIVITY_SERVICE) as? ActivityManager
      ?: return DeviceProfile.MID

    val memoryInfo = ActivityManager.MemoryInfo()
    activityManager.getMemoryInfo(memoryInfo)

    return when {
      activityManager.isLowRamDevice || memoryInfo.totalMem < 4L * 1024 * 1024 * 1024 ->
        DeviceProfile.BASIC

      memoryInfo.totalMem < 6L * 1024 * 1024 * 1024 || activityManager.memoryClass <= 256 ->
        DeviceProfile.MID

      else ->
        DeviceProfile.HIGH
    }
  }
}
