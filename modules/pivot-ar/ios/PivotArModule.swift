import ExpoModulesCore

/**
 Stub de iOS. Existe para que el proyecto compile en Xcode y para que el contrato
 de PivotAR tenga una sola forma en las dos plataformas.

 La implementacion real, ARKit mas Cloud Anchors via `arcore-ios-sdk`, es la
 Etapa 6 del plan. Hasta entonces todo lanza `unsupported` y la app puede
 preguntar por `isSupported()` para decidir que ensenar.
 */
public class PivotArModule: Module {
  public func definition() -> ModuleDefinition {
    Name("PivotAr")

    AsyncFunction("isSupported") { () -> [String: Any] in
      ["supported": false, "reason": "platform-not-implemented"]
    }

    AsyncFunction("hostRoom") { (_: [String: Any]) -> [String: Any] in
      throw UnsupportedPlatformException()
    }

    AsyncFunction("joinRoom") { (_: String) -> [String: Any] in
      throw UnsupportedPlatformException()
    }

    AsyncFunction("anchorLocally") { () -> [String: Any] in
      throw UnsupportedPlatformException()
    }

    AsyncFunction("placeModel") { (_: String, _: [String: Any]) in
      throw UnsupportedPlatformException()
    }

    Function("syncLessonState") { (_: [String: Any]) in
      // No-op: sin sesion AR en iOS no hay nada que sincronizar todavia.
    }

    AsyncFunction("reset") {
      // No-op: no hay nada que cancelar.
    }

    View(PivotArView.self) {
      Events("onTrackingStateChange", "onAnchorHosted", "onAnchorResolved", "onError")

      Prop("planeRenderer") { (_: PivotArView, _: Bool) in
        // No-op hasta la Etapa 6.
      }

      Prop("arMode") { (_: PivotArView, _: String) in
        // El modo queda en el contrato; el runtime iOS llega en la Etapa 6.
      }
    }
  }
}

internal final class UnsupportedPlatformException: Exception {
  override var reason: String {
    "PivotAR todavia no esta implementado en iOS. Llega en la Etapa 6 del plan; " +
      "usa isSupported() para detectarlo antes de abrir la pantalla de AR."
  }

  override var code: String {
    "unsupported"
  }
}
