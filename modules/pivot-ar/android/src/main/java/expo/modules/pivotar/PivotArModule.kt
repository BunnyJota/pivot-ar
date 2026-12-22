package expo.modules.pivotar

import com.google.ar.core.ArCoreApk
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class PivotArModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("PivotAr")

    AsyncFunction("isSupported") {
      val context = appContext.reactContext ?: return@AsyncFunction mapOf(
        "supported" to false,
        "reason" to "unknown"
      )
      when (ArCoreApk.getInstance().checkAvailability(context)) {
        ArCoreApk.Availability.SUPPORTED_INSTALLED ->
          mapOf<String, Any>("supported" to true)

        ArCoreApk.Availability.SUPPORTED_APK_TOO_OLD ->
          mapOf<String, Any>("supported" to false, "reason" to "arcore-needs-update")

        ArCoreApk.Availability.SUPPORTED_NOT_INSTALLED ->
          mapOf<String, Any>("supported" to false, "reason" to "arcore-not-installed")

        ArCoreApk.Availability.UNSUPPORTED_DEVICE_NOT_CAPABLE ->
          mapOf<String, Any>("supported" to false, "reason" to "device-not-capable")

        else ->
          mapOf<String, Any>("supported" to false, "reason" to "unknown")
      }
    }

    AsyncFunction("hostRoom") Coroutine { options: HostRoomOptionsRecord ->
      PivotArView.requireCurrent().hostRoom(options.ttlDays.coerceIn(1, 365))
    }

    AsyncFunction("joinRoom") Coroutine { cloudAnchorId: String ->
      PivotArView.requireCurrent().joinRoom(cloudAnchorId)
    }

    AsyncFunction("anchorLocally") Coroutine { ->
      PivotArView.requireCurrent().anchorLocally()
    }

    AsyncFunction("placeModel") Coroutine { modelKey: String, transform: TransformRecord ->
      PivotArView.requireCurrent().placeModel(modelKey, transform)
    }

    Function("syncLessonState") { state: LessonStateRecord ->
      PivotArView.requireCurrent().syncLessonState(state)
    }

    AsyncFunction("reset") {
      PivotArView.requireCurrent().reset()
    }.runOnQueue(Queues.MAIN)

    View(PivotArView::class) {
      Events(
        "onTrackingStateChange",
        "onAnchorHosted",
        "onAnchorResolved",
        "onModelRelocated",
        "onModelLoaded",
        "onError"
      )

      Prop("planeRenderer") { view: PivotArView, enabled: Boolean ->
        view.planeRenderer = enabled
      }

      Prop("arMode") { view: PivotArView, mode: String ->
        view.arMode = mode
      }

      OnViewDestroys { view: PivotArView ->
        // Sin esto, las peticiones en vuelo siguen facturando en Google Cloud
        // despues de que el usuario haya salido de la pantalla.
        view.release()
      }
    }
  }
}
