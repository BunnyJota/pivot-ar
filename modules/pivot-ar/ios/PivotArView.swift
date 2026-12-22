import ExpoModulesCore

/**
 Marcador de posicion de la vista AR en iOS: una superficie vacia para que el
 layout de las pantallas compartidas no se rompa al montarla. El `ARView` de
 ARKit entra en la Etapa 6.
 */
public class PivotArView: ExpoView {
  required init(appContext: AppContext? = nil) {
    super.init(appContext: appContext)
    clipsToBounds = true
  }
}
